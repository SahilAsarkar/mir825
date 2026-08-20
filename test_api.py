import urllib.request, urllib.error, json

data = json.dumps({'email': 'admin@onesmarter.com', 'password': 'adminpassword', 'code': ''}).encode()
req = urllib.request.Request('http://127.0.0.1:8000/api/auth/login/', data=data, headers={'Content-Type': 'application/json'})
res = urllib.request.urlopen(req)
token = json.loads(res.read())['token']

req2 = urllib.request.Request('http://127.0.0.1:8000/api/users/create/', 
                              data=json.dumps({'name': 'Test', 'email': 'test4@test.com', 'password': 'pw', 'role': 'User', 'clients': ['abchp']}).encode(), 
                              headers={'Content-Type': 'application/json', 'Authorization': 'Token ' + token})
try:
    urllib.request.urlopen(req2)
except urllib.error.HTTPError as e:
    with open('error.html', 'wb') as f:
        f.write(e.read())
