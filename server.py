from flask import Flask, request, jsonify, render_template, send_from_directory
import json
import os
from datetime import datetime

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = 'tuntu-family-pipe-services-2024'
app.config['UPLOAD_FOLDER'] = 'static/images'

# File paths
DATA_DIR = 'data'
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs('templates', exist_ok=True)

REQUESTS_FILE = os.path.join(DATA_DIR, 'service_requests.json')
PRODUCTS_FILE = os.path.join(DATA_DIR, 'products.json')
ORDERS_FILE = os.path.join(DATA_DIR, 'orders.json')

def init_sample_data():
    """Initialize with sample data"""
    sample_data = {
        "products": [
            {
                "id": 1,
                "name": "Stainless Steel Pipe 2-inch",
                "category": "pipes",
                "description": "304 Stainless steel pipe, 2-inch diameter, schedule 40",
                "price": 12.50,
                "unit": "foot",
                "stock": 150,
                "image": "/static/images/pipe1.jpg",
                "specs": {
                    "material": "304 SS",
                    "diameter": "2 inch",
                    "wall_thickness": "0.154 inch"
                },
                "features": ["Corrosion resistant", "Food grade", "Weldable"]
            },
            {
                "id": 2,
                "name": "Carbon Steel Pipe 3-inch",
                "category": "pipes",
                "description": "ASTM A106 carbon steel pipe, 3-inch diameter, schedule 80",
                "price": 8.75,
                "unit": "foot",
                "stock": 200,
                "image": "/static/images/pipe2.jpg",
                "specs": {
                    "material": "A106 Gr B",
                    "diameter": "3 inch",
                    "wall_thickness": "0.216 inch"
                },
                "features": ["High strength", "Cost effective", "Versatile"]
            },
            {
                "id": 3,
                "name": "PVC Pipe 4-inch",
                "category": "pipes",
                "description": "Schedule 40 PVC pipe, 4-inch diameter",
                "price": 4.25,
                "unit": "foot",
                "stock": 300,
                "image": "/static/images/pipe3.jpg",
                "specs": {
                    "material": "PVC",
                    "diameter": "4 inch",
                    "wall_thickness": "0.237 inch"
                },
                "features": ["Lightweight", "Corrosion resistant", "Easy installation"]
            }
        ],
        "services": [
            {
                "id": 1,
                "name": "Precision Pipe Drilling",
                "category": "drilling",
                "description": "Professional pipe drilling service with precision accuracy",
                "hourly_rate": 85.00,
                "min_hours": 2,
                "image": "/static/images/drilling-service.jpg",
                "features": ["Laser guided", "CAD/CAM support", "Quality certification"],
                "materials": ["Stainless Steel", "Carbon Steel", "Aluminum", "Copper"]
            },
            {
                "id": 2,
                "name": "Pipe Threading Service",
                "category": "threading",
                "description": "High-quality pipe threading for perfect connections",
                "hourly_rate": 75.00,
                "min_hours": 1,
                "image": "/static/images/threading-service.jpg",
                "features": ["NPT standards", "Precision threads", "Leak testing"],
                "materials": ["Steel", "Brass", "Stainless Steel"]
            },
            {
                "id": 3,
                "name": "Pipe Cutting Service",
                "category": "cutting",
                "description": "Precision pipe cutting to your specifications",
                "hourly_rate": 65.00,
                "min_hours": 1,
                "image": "/static/images/cutting-service.jpg",
                "features": ["Clean cuts", "Various diameters", "Quick turnaround"],
                "materials": ["All metals", "PVC", "Composite"]
            }
        ]
    }

    # Create data files if they don't exist
    try:
        if not os.path.exists(PRODUCTS_FILE):
            with open(PRODUCTS_FILE, 'w', encoding='utf-8') as f:
                json.dump(sample_data, f, indent=2, ensure_ascii=False)
            print("✅ Sample products and services data created!")
        
        if not os.path.exists(REQUESTS_FILE):
            with open(REQUESTS_FILE, 'w', encoding='utf-8') as f:
                json.dump([], f, indent=2)
            print("✅ Service requests file created!")
        
        if not os.path.exists(ORDERS_FILE):
            with open(ORDERS_FILE, 'w', encoding='utf-8') as f:
                json.dump([], f, indent=2)
            print("✅ Orders file created!")
    except Exception as e:
        print(f"❌ Error creating data files: {e}")

def load_json_file(filename):
    """Safely load JSON data from file"""
    try:
        if os.path.exists(filename):
            with open(filename, 'r', encoding='utf-8') as f:
                return json.load(f)
        return {} if 'products' in filename else []
    except Exception as e:
        print(f"❌ Error loading {filename}: {e}")
        return {} if 'products' in filename else []

def save_json_file(filename, data):
    """Safely save data to JSON file"""
    try:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"❌ Error saving {filename}: {e}")
        return False

# CORS headers
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Main route
@app.route('/')
def home():
    return render_template('index.html')

# Static files route
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

# API Routes
@app.route('/api/products', methods=['GET'])
def get_products():
    """Get all products"""
    try:
        data = load_json_file(PRODUCTS_FILE)
        products = data.get('products', [])
        print(f"📦 Returning {len(products)} products")
        return jsonify({
            'success': True,
            'products': products
        })
    except Exception as e:
        print(f"❌ Error in /api/products: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'products': []
        }), 500

@app.route('/api/services', methods=['GET'])
def get_services():
    """Get all services"""
    try:
        data = load_json_file(PRODUCTS_FILE)
        services = data.get('services', [])
        print(f"🛠️ Returning {len(services)} services")
        return jsonify({
            'success': True,
            'services': services
        })
    except Exception as e:
        print(f"❌ Error in /api/services: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'services': []
        }), 500

@app.route('/api/service-request', methods=['POST'])
def submit_service_request():
    """Submit a new service request"""
    try:
        print("📨 Received service request submission")
        
        # Check if request has JSON data
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Content-Type must be application/json'
            }), 400
            
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'No JSON data received'
            }), 400
        
        print(f"📝 Request data: {data}")
        
        # Validate required fields
        required_fields = ['service_type', 'pipe_material', 'contact_name', 'contact_email', 'contact_phone']
        missing_fields = []
        
        for field in required_fields:
            if field not in data or not str(data[field]).strip():
                missing_fields.append(field)
        
        if missing_fields:
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        # Load existing requests
        requests = load_json_file(REQUESTS_FILE)
        if not isinstance(requests, list):
            requests = []
        
        # Create new request
        new_request = {
            'id': len(requests) + 1,
            'service_type': data.get('service_type', ''),
            'pipe_material': data.get('pipe_material', ''),
            'pipe_diameter': float(data.get('pipe_diameter', 0)) if data.get('pipe_diameter') else 0,
            'estimated_hours': int(data.get('estimated_hours', 1)) if data.get('estimated_hours') else 1,
            'description': data.get('description', ''),
            'contact_name': data.get('contact_name', '').strip(),
            'contact_email': data.get('contact_email', '').strip(),
            'contact_phone': data.get('contact_phone', '').strip(),
            'timestamp': datetime.now().isoformat(),
            'status': 'Pending'
        }
        
        requests.append(new_request)
        
        # Save to file
        if save_json_file(REQUESTS_FILE, requests):
            print(f"✅ Service request saved with ID: {new_request['id']}")
            return jsonify({
                'success': True,
                'request_id': new_request['id'],
                'message': 'Service request submitted successfully!'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to save service request'
            }), 500
            
    except Exception as e:
        print(f"❌ Error in /api/service-request: {e}")
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500

@app.route('/api/place-order', methods=['POST'])
def place_order():
    """Place a new product order"""
    try:
        print("🛒 Received order placement request")
        
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Request must be JSON'
            }), 400
            
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'No JSON data received'
            }), 400
            
        orders = load_json_file(ORDERS_FILE)
        if not isinstance(orders, list):
            orders = []
        
        new_order = {
            'id': len(orders) + 1,
            'items': data.get('items', []),
            'total': float(data.get('total', 0)),
            'timestamp': datetime.now().isoformat(),
            'status': 'Processing'
        }
        
        orders.append(new_order)
        
        if save_json_file(ORDERS_FILE, orders):
            print(f"✅ Order placed with ID: {new_order['id']}")
            return jsonify({
                'success': True,
                'order_id': new_order['id'],
                'message': 'Order placed successfully!'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to save order'
            }), 500
            
    except Exception as e:
        print(f"❌ Error in /api/place-order: {e}")
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500

@app.route('/api/service-requests', methods=['GET'])
def get_service_requests():
    """Get all service requests"""
    try:
        requests = load_json_file(REQUESTS_FILE)
        if not isinstance(requests, list):
            requests = []
            
        print(f"📋 Returning {len(requests)} service requests")
        return jsonify({
            'success': True,
            'requests': requests
        })
    except Exception as e:
        print(f"❌ Error in /api/service-requests: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'requests': []
        }), 500

@app.route('/api/product-orders', methods=['GET'])
def get_product_orders():
    """Get all product orders"""
    try:
        orders = load_json_file(ORDERS_FILE)
        if not isinstance(orders, list):
            orders = []
            
        print(f"📦 Returning {len(orders)} product orders")
        return jsonify({
            'success': True,
            'orders': orders
        })
    except Exception as e:
        print(f"❌ Error in /api/product-orders: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'orders': []
        }), 500

# Test route to check if API is working
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'API is working!',
        'timestamp': datetime.now().isoformat(),
        'endpoints': {
            'products': '/api/products',
            'services': '/api/services',
            'service_request': '/api/service-request',
            'place_order': '/api/place-order'
        }
    })

# Simple test route
@app.route('/api/test')
def test_api():
    return jsonify({'status': 'success', 'message': 'API test successful!'})

# Error handlers
@app.errorhandler(404)
def not_found(error):
    if request.path.startswith('/api/'):
        return jsonify({
            'success': False,
            'error': f'API endpoint not found: {request.path}'
        }), 404
    return render_template('index.html')

@app.errorhandler(500)
def internal_error(error):
    if request.path.startswith('/api/'):
        return jsonify({
            'success': False,
            'error': 'Internal server error'
        }), 500
    return render_template('index.html')

@app.errorhandler(Exception)
def handle_exception(error):
    if request.path.startswith('/api/'):
        return jsonify({
            'success': False,
            'error': f'Unexpected error: {str(error)}'
        }), 500
    return render_template('index.html')

if __name__ == '__main__':
    # Initialize sample data
    init_sample_data()
    
    print("\n" + "="*60)
    print("🚀 TUU TUU FAMILY PIPE & TUBE WELL SERVICES")
    print("="*60)
    print("📡 Available API Endpoints:")
    print("  GET  /api/health           - Health check")
    print("  GET  /api/products         - Get products")
    print("  GET  /api/services         - Get services")
    print("  POST /api/service-request  - Submit service request")
    print("  POST /api/place-order      - Place product order")
    print("  GET  /api/service-requests - Get service requests")
    print("  GET  /api/product-orders   - Get product orders")
    print("  GET  /api/test             - Test endpoint")
    print("🌐 Starting server on: http://localhost:5000")
    print("="*60 + "\n")
    
    # Run the application
    try:
        app.run(debug=True, host='0.0.0.0', port=5000)
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        print("💡 Try using a different port: python app.py --port 5001")