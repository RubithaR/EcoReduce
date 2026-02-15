import urllib.request
import json
import os
import glob
import mimetypes
import uuid

url = "http://127.0.0.1:8000/detect-plastic"

def post_multipart(url, fields, files):
    boundary = uuid.uuid4().hex
    data = []
    
    for name, value in fields.items():
        data.append(f'--{boundary}')
        data.append(f'Content-Disposition: form-data; name="{name}"')
        data.append('')
        data.append(str(value))
        
    for name, filename in files.items():
        with open(filename, 'rb') as f:
            file_content = f.read()
        
        mime_type = mimetypes.guess_type(filename)[0] or 'application/octet-stream'
        data.append(f'--{boundary}')
        data.append(f'Content-Disposition: form-data; name="{name}"; filename="{os.path.basename(filename)}"')
        data.append(f'Content-Type: {mime_type}')
        data.append('')
        data.append(file_content)

    data.append(f'--{boundary}--')
    data.append('')
    
    body = b'\r\n'.join([
        s.encode('utf-8') if isinstance(s, str) else s 
        for s in data
    ])
    
    req = urllib.request.Request(url, data=body)
    req.add_header('Content-Type', f'multipart/form-data; boundary={boundary}')
    
    try:
        with urllib.request.urlopen(req) as response:
            return response.read(), response.status
    except urllib.error.HTTPError as e:
        return e.read(), e.code
    except Exception as e:
        return str(e).encode(), 500

# Find all jpeg/jpg images
images = glob.glob("*.jpeg") + glob.glob("*.jpg")
print(f"Found images: {images}")

for image_path in images:
    if "bill" in image_path.lower(): continue
    
    print(f"\n--- Testing {image_path} ---")
    response_body, status = post_multipart(url, {}, {'file': image_path})
    
    print(f"Status: {status}")
    if status == 200:
        try:
            # Check for empty response
            if not response_body:
                print("Empty response body")
                continue
                
            data = json.loads(response_body)
            print(json.dumps(data, indent=2))
        except Exception as e:
            print(f"Error parsing JSON: {e}")
            print(f"Raw Body: {response_body}")
    else:
        print(f"Error Response: {response_body}")
