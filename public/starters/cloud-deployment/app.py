import json,os,uuid
from wsgiref.simple_server import make_server

def application(environ,start_response):
    request_id=str(uuid.uuid4())
    status='200 OK' if environ.get('PATH_INFO')=='/health' else '404 Not Found'
    body=json.dumps({'status':'ok' if status.startswith('200') else 'not_found','version':os.environ.get('APP_VERSION','local-v1'),'request_id':request_id}).encode()
    start_response(status,[('Content-Type','application/json'),('Content-Length',str(len(body))),('X-Request-ID',request_id),('Cache-Control','no-store')])
    return [body]
if __name__=='__main__':
    port=int(os.environ.get('PORT','8080'))
    with make_server('0.0.0.0',port,application) as server:server.serve_forever()
