import os
import json
from datetime import datetime
from flask import request, jsonify
from utils.cloudinary_service import upload_image
from .ai_controller import get_groq_client
from database.db_config import get_db_connection


SYSTEM_PROMPT = """
You are the BalSuraksha AI Assistant, a specialized helper for child health, nutrition, and vaccination in India (ICDS/Ministry style).
Guidelines:
1. Provide accurate, helpful, and culturally relevant advice for Indian contexts.
2. For medical concerns, always recommend consulting a doctor/PHC.
3. Keep responses concise and use Telugu translations for key terms when helpful.
4. You MUST return your response in a JSON object format: {"reply": "your message here"}.
"""

def _ensure_db_save(user_id, role, message, response_text):
    """Save chat message to database. Table is assumed to exist from init_db."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('INSERT INTO ai_chat_messages (user_id, role, message, response, timestamp) VALUES (?, ?, ?, ?, ?)',
                    (user_id, role, message, response_text, datetime.utcnow()))
        conn.commit()
        conn.close()
    except Exception as e:
        print('Failed to save chat message:', e)

def chat():
    """Context-aware AI chat endpoint with persistent history."""
    try:
        data = request.get_json() or {}
        user_message = data.get('message', '')
        child_id = data.get('childId')
        
        # Get user info from token
        user = getattr(request, 'user', {})
        uid = user.get('userId')
        role = user.get('role')

        if not user_message:
            return jsonify({'success': False, 'message': 'No message provided'}), 400

        client = get_groq_client()
        
        # Build prompt
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        
        # Context extraction
        prompt_content = user_message
        if child_id:
            try:
                conn = get_db_connection()
                cur = conn.cursor()
                cur.execute('SELECT name, dob, status, address FROM children WHERE id = ?', (child_id,))
                child = cur.fetchone()
                conn.close()
                if child:
                    prompt_content = (
                        f"CONTEXT: Analyzing child '{child['name']}' (DOB: {child['dob']}, Status: {child['status']}).\n"
                        f"User Question: {user_message}"
                    )
            except Exception as e:
                print('Failed to fetch child context:', e)
        
        messages.append({"role": "user", "content": prompt_content})

        if not client:
            print("[CHAT] Groq client is None. Falling back to demo mode.")
            response_text = f"Demo Mode (No API Key): Echoing your message: {user_message}. Please configure GROQ_CHAT_API_KEY for real AI responses."
        else:
            try:
                # Some models might not support response_format={"type": "json_object"} 
                # or require "JSON" to be in the prompt.
                completion = client.chat.completions.create(
                    model=os.getenv('GROQ_CHAT_MODEL', 'llama-3.3-70b-versatile'),
                    messages=messages,
                    # We'll try without strict JSON mode first if it's causing 400s, 
                    # but the prompt already asks for JSON.
                )
                res_content = completion.choices[0].message.content
                
                # Attempt to parse JSON from the response text
                try:
                    # Clean the response in case there's markdown around it
                    cleaned_content = res_content.strip()
                    if cleaned_content.startswith('```json'):
                        cleaned_content = cleaned_content.split('```json')[1].split('```')[0].strip()
                    elif cleaned_content.startswith('```'):
                        cleaned_content = cleaned_content.split('```')[1].split('```')[0].strip()
                        
                    res_json = json.loads(cleaned_content)
                    response_text = res_json.get('reply', res_content)
                except Exception:
                    # Fallback to the raw content if not valid JSON
                    response_text = res_content
            except Exception as e:
                print(f'[CHAT] AI completion failed: {e}')
                response_text = "I apologize, but I encountered an error processing that. (క్షమించండి, లోపం సంభవించింది. మళ్ళీ ప్రయత్నించండి.)"

        # Persist chat
        if uid:
            _ensure_db_save(uid, role, user_message, response_text)

        return jsonify({'success': True, 'reply': response_text}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def get_chat_history():
    """Retrieve chat history for the authenticated user."""
    try:
        user = getattr(request, 'user', {})
        user_id = user.get('userId')
        if not user_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 401
        
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('''
            SELECT message, response, timestamp 
            FROM ai_chat_messages 
            WHERE user_id = ? 
            ORDER BY timestamp ASC 
            LIMIT 50
        ''', (user_id,))
        rows = cur.fetchall()
        conn.close()
        
        history = []
        for r in rows:
            history.append({
                'id': f"h-{r['timestamp']}",
                'text': r['message'],
                'sender': 'user',
                'ts': r['timestamp']
            })
            history.append({
                'id': f"ai-{r['timestamp']}",
                'text': r['response'],
                'sender': 'ai',
                'ts': r['timestamp']
            })
            
        return jsonify({'success': True, 'history': history}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def clear_chat():
    """Clear chat messages for the authenticated user."""
    try:
        user = getattr(request, 'user', {})
        user_id = user.get('userId')
        if not user_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 401
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('DELETE FROM ai_chat_messages WHERE user_id = ?', (user_id,))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Chat cleared (చాట్ క్లియర్ చేయబడింది)'}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
