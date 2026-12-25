import os,json,urllib.request,urllib.error,unittest,secrets
BASE='http://127.0.0.1:8200'
ROOT=os.environ['VAULT_TOKEN']
CANARY=secrets.token_hex(24)
def api(path,token=ROOT,data=None):
    req=urllib.request.Request(BASE+'/v1/'+path,data=None if data is None else json.dumps(data).encode(),headers={'X-Vault-Token':token,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=5) as r:
        return json.load(r) if r.status!=204 else {}
def resolve(env,token):
    if env not in ('dev','qa','pre'): raise ValueError('invalid environment')
    return api('secret/data/'+env+'/microservicio1',token)['data']['data']['client_secret']
def safe_report(env,ok):
    return json.dumps({'environment':env,'ok':ok})
for env in ('dev','qa','pre'):
    api('secret/data/'+env+'/microservicio1',data={'data':{'client_secret':CANARY+env}})
api('sys/policies/acl/qa-only',data={'policy':'path "secret/data/qa/microservicio1" { capabilities = ["read"] }'})
TOKEN=api('auth/token/create',data={'policies':['qa-only'],'no_default_policy':True})['auth']['client_token']
def canary(value):
    # Values that leak-scan.py must not find in output, reports or logs.
    if os.environ.get('CANARY_FILE'):
        with open(os.environ['CANARY_FILE'],'a') as f: f.write(value+'\n')
    return value
canary(CANARY); canary(TOKEN)
class Tests(unittest.TestCase):
    def test_01_qa_read(self): self.assertTrue(resolve('qa',TOKEN)==CANARY+'qa')
    def test_02_dev_denied(self):
        with self.assertRaises(urllib.error.HTTPError) as e: resolve('dev',TOKEN)
        self.assertEqual(e.exception.code,403)
    def test_03_pre_denied(self):
        with self.assertRaises(urllib.error.HTTPError): resolve('pre',TOKEN)
    def test_04_bad_token(self):
        with self.assertRaises(urllib.error.HTTPError): resolve('qa','invalid')
    def test_05_missing_token(self):
        with self.assertRaises(urllib.error.HTTPError): resolve('qa','')
    def test_06_missing_path(self):
        with self.assertRaises(urllib.error.HTTPError): api('secret/data/missing')
    def test_07_traversal(self):
        with self.assertRaises(ValueError): resolve('../dev',TOKEN)
    def test_08_missing_env(self):
        with self.assertRaises(ValueError): resolve('',TOKEN)
    def test_09_revoked_token(self):
        t=canary(api('auth/token/create',data={'policies':['qa-only']})['auth']['client_token'])
        api('auth/token/revoke',data={'token':t})
        with self.assertRaises(urllib.error.HTTPError): resolve('qa',t)
    def test_10_write_denied(self):
        with self.assertRaises(urllib.error.HTTPError): api('secret/data/qa/microservicio1',TOKEN,{'data':{'client_secret':'bad'}})
    def test_11_report(self): self.assertNotIn(CANARY,safe_report('qa',True))
    def test_12_context(self): self.assertTrue(all(resolve(e,ROOT)==CANARY+e for e in ('dev','qa','pre')))
if __name__=='__main__':
    result=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Tests))
    with open('exp-06-result.json','w') as f: json.dump({'scope':'isolated Vault access probes; not runner integration or egress validation','tests':result.testsRun,'failures':len(result.failures),'errors':len(result.errors)},f)
    raise SystemExit(not result.wasSuccessful())
