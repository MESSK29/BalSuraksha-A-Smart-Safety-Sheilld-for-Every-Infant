import os
from flask import jsonify, request

def get_maps_key():
    """Return Google Maps API key from server env for authenticated users."""
    try:
        # request.user will be set by token_required middleware
        role = request.user.get('role') if request.user else None
        if role not in ('anganwadi_worker', 'supervisor', 'parent'):
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        key = os.getenv('GOOGLE_MAPS_API_KEY')
        if not key:
            return jsonify({'success': False, 'message': 'Maps key not configured'}), 500
        return jsonify({'success': True, 'key': key}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def reverse_geocode():
    """Reverse geocode lat/lng sent from frontend using server-side Google Maps key."""
    try:
        data = request.get_json() or {}
        lat = data.get('lat')
        lng = data.get('lng')
        if lat is None or lng is None:
            return jsonify({'success': False, 'message': 'Missing coordinates'}), 400
        try:
            lat = float(lat); lng = float(lng)
        except Exception:
            return jsonify({'success': False, 'message': 'Invalid coordinate format'}), 400
        if not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
            return jsonify({'success': False, 'message': 'Coordinates out of range'}), 400

        key = os.getenv('GOOGLE_MAPS_API_KEY')
        if not key:
            return jsonify({'success': False, 'message': 'Maps key not configured'}), 500

        geocode_url = 'https://maps.googleapis.com/maps/api/geocode/json'
        params = {'latlng': f"{lat},{lng}", 'key': key}
        import requests
        resp = requests.get(geocode_url, params=params, timeout=8)
        if resp.status_code != 200:
            # Log response for easier debugging
            try:
                body = resp.text
            except Exception:
                body = '<unreadable response body>'
            print(f"[DEBUG] Geocoding failed: status={resp.status_code}, body={body}")
            return jsonify({'success': False, 'message': f'Geocoding failed (status {resp.status_code})'}), 502
        try:
            j = resp.json()
        except Exception as e:
            print(f"[DEBUG] Failed to parse geocoding response JSON: {e} - raw: {resp.text}")
            return jsonify({'success': False, 'message': 'Geocoding returned invalid JSON'}), 502
        if not j.get('results'):
            # Log full response to help debug issues like REQUEST_DENIED or ZERO_RESULTS
            try:
                print(f"[DEBUG] Geocoding returned no results: {json.dumps(j)}")
            except Exception:
                print(f"[DEBUG] Geocoding returned no results and failed to stringify response: {j}")
            return jsonify({'success': False, 'message': 'No address found'}), 404
        best = j['results'][0]
        formatted = best.get('formatted_address')
        components = best.get('address_components', [])
        out = {'formatted_address': formatted, 'components': {}, 'raw': best}
        for c in components:
            types = c.get('types', [])
            if 'postal_code' in types:
                out['components']['pincode'] = c.get('long_name')
            if 'administrative_area_level_2' in types:
                out['components']['district'] = c.get('long_name')
            if 'administrative_area_level_1' in types:
                out['components']['state'] = c.get('long_name')
            if 'locality' in types or 'sublocality' in types or 'neighborhood' in types:
                out['components'].setdefault('town', c.get('long_name'))
        out['components']['latitude'] = lat
        out['components']['longitude'] = lng
        return jsonify({'success': True, 'address': out}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
