import json,http.server,re
s=open('/home/user/site/steamdata.js').read();L=json.loads(s[s.index('const STEAM=')+12:s.index('];')+1])
g=[{'appid':int(x['id']),'name':x['n'],'playtime_forever':int((x['h'] or 5)*60)+30} for x in L]+[{'appid':a,'name':n,'playtime_forever':p} for a,n,p in((413150,'Stardew Valley',1234),(367520,'Hollow Knight',0),(1145360,'Hades',600),(999999999,'Foo Playtest',10))]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200);self.end_headers();self.wfile.write(json.dumps({'response':{'game_count':260,'games':g if 'key=ok' in self.path else []}}).encode())
    def log_message(*a):pass
http.server.HTTPServer(('127.0.0.1',8155),H).serve_forever()
