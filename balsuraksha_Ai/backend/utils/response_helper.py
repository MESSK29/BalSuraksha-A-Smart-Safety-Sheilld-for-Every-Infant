from flask import jsonify

def success_response(data=None, message=None, code=200):
    """Standard success response"""
    resp = {'success': True}
    if data is not None:
        resp.update(data)
    if message:
        resp['message'] = message
    return jsonify(resp), code

def error_response(message="An error occurred", code=400, errors=None):
    """Standard error response"""
    resp = {
        'success': False,
        'message': message
    }
    if errors:
        resp['errors'] = errors
    return jsonify(resp), code
