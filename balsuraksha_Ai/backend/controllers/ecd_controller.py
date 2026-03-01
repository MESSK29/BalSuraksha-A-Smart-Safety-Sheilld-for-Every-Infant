from flask import request, jsonify
from database.db_config import get_db
from utils.auth_middleware import token_required

def analyze_ecd_risk():
    """ECD Risk Stratification logic (Random Forest style)"""
    try:
        data = request.json
        # Indicators: GM, FM, LC, COG, SE (0-100 scale)
        indicators = {
            'gm': int(data.get('gm', 0)),
            'fm': int(data.get('fm', 0)),
            'lc': int(data.get('lc', 0)),
            'cog': int(data.get('cog', 0)),
            'se': int(data.get('se', 0))
        }
        
        # Simple rule-based stratification for the module
        score = sum(indicators.values()) / 5
        level = "low"
        if score < 50: level = "high"
        elif score < 75: level = "medium"
        
        factors = []
        if indicators['gm'] < 60: factors.append("Gross Motor Delay")
        if indicators['cog'] < 60: factors.append("Cognitive Lag")
        
        result = {
            'level': level,
            'score': score,
            'contributingFactors': factors,
            'referralRequired': level == 'high'
        }
        
        return jsonify({'success': True, 'result': result}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
