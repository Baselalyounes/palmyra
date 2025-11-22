import requests, sys
base = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4000'
print('Checking gateway health...')
print(requests.get(base + '/health').text)
