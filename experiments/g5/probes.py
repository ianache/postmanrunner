import csv, json, sqlite3, random, time, statistics, re, io, pathlib, unittest
import xml.etree.ElementTree as ET
from urllib.parse import quote
import openpyxl
import yaml
OUT=pathlib.Path("g5-results")
OUT.mkdir(exist_ok=True)
def save(name,data): (OUT/(name+".json")).write_text(json.dumps(data,indent=2))
def select(items, predicate):
    by={i["id"]:i for i in items}
    result=[]; visiting=set()
    def visit(k):
        if k in visiting: raise ValueError("cycle")
        if k in result:return
        visiting.add(k)
        for d in by[k].get("deps",[]):visit(d)
        visiting.remove(k);result.append(k)
    for i in items:
        if predicate(set(i.get("parent",[])+i.get("tags",[]))):visit(i["id"])
    return result
def context(env,ref):
    if env not in {"dev","qa","pre"}:raise ValueError("env")
    if ref!="vault:secret/${env}/microservicio1/client_secret":raise ValueError("ref")
    return ref.replace("${env}",env)
class Probes(unittest.TestCase):
    def test_exp02(self):
        a=[dict(id="a",tags=["smoke"],parent=["api"]),dict(id="b",tags=["destructive"],parent=["api"]),dict(id="c",tags=["smoke"],deps=["b"])]
        cases=[(lambda t:"smoke" in t,["a","b","c"]),(lambda t:"api" in t,["a","b"]),(lambda t:"api" in t and "smoke" in t,["a"]),(lambda t:"destructive" in t,["b"]),(lambda t:not t,[]),(lambda t:True,["a","b","c"]),(lambda t:False,[]),(lambda t:"missing" in t,[]),(lambda t:"smoke" in t or "api" in t,["a","b","c"]),(lambda t:"api" in t and "destructive" not in t,["a"])]
        for pred,expected in cases:self.assertEqual(select(a,pred),expected)
        with self.assertRaises(ValueError):select([dict(id="x",deps=["x"])],lambda t:True)
        with self.assertRaises(KeyError):select([dict(id="x",deps=["missing"])],lambda t:True)
        save("exp02",{"cases":12,"scope":"predicate and dependency prototype; no expression parser; explicit dependencies may override exclusion"})
    def test_exp03(self):
        def run(n):
            start=time.perf_counter()
            for _ in range(n):time.sleep(.002)
            return time.perf_counter()-start
        run(30);pairs=[]
        for i in range(10):
            if i%2: b=run(10);a=run(30)
            else:a=run(30);b=run(10)
            pairs.append([a,b])
        reduction=statistics.median([1-b/a for a,b in pairs])
        self.assertGreaterEqual(reduction,.3)
        save("exp03",{"pairs":pairs,"median_reduction":reduction,"scope":"synthetic delay only; not HTTP Runtime benchmark"})
    def test_exp04(self):
        rows=[{"id":1,"name":"a"},{"id":2,"name":"b"}]
        c=list(csv.DictReader(io.StringIO("id,name\n1,a\n2,b\n")))
        for r in c:r["id"]=int(r["id"])
        w=openpyxl.Workbook();s=w.active;s.append(["id","name"])
        for r in rows:s.append(list(r.values()))
        b=io.BytesIO();w.save(b);b.seek(0)
        x=list(openpyxl.load_workbook(b,read_only=True).active.values)
        db=sqlite3.connect(":memory:");db.execute("create table data(id integer,name text)");db.executemany("insert into data values(?,?)",[(r["id"],r["name"]) for r in rows]);db.execute("pragma query_only=on")
        sql=[dict(zip(["id","name"],r)) for r in db.execute("select id,name from data order by id")]
        with self.assertRaises(sqlite3.OperationalError):db.execute("delete from data")
        for result in [c,[dict(zip(x[0],r)) for r in x[1:]],json.loads(json.dumps(rows)),yaml.safe_load(yaml.safe_dump(rows)),sql]:self.assertEqual(result,rows)
        save("exp04",{"sources":5,"rows":2,"read_only_sql":True,"scope":"positive normalization and SQL write denial; negative corpus pending"})
    def test_exp05(self):
        rows=list(range(10));expected=random.Random(42).sample(rows,len(rows))
        for _ in range(10):
            self.assertEqual(random.Random(42).sample(rows,len(rows)),expected)
            self.assertEqual(list(rows),list(range(10)))
        self.assertEqual(sorted(expected),rows)
        save("exp05",{"seed":42,"repeats":10,"sequential":rows,"shuffle":expected,"scope":"Python prototype, not Runtime adapter"})
    def test_exp07(self):
        ref="vault:secret/${env}/microservicio1/client_secret"
        for env in ["dev","qa","pre"]:self.assertEqual(context(env,ref),f"vault:secret/{env}/microservicio1/client_secret")
        for env,r in [("../qa",ref),("",ref),("qa","vault:secret/../x")]:
            with self.assertRaises(ValueError):context(env,r)
        save("exp07",{"positive":3,"negative":3,"scope":"reference resolution only; no Vault call"})
    def test_exp08(self):
        root=ET.Element("testsuite");events=[]
        for case in range(6):
            for iteration in range(3):
                key=f"run-1:{case}:{iteration}";failed=case==5
                event={"id":key,"status":"failed" if failed else "passed"};events.append(event)
                tc=ET.SubElement(root,"testcase",name=key)
                if failed:ET.SubElement(tc,"failure")
                (OUT/(key.replace(":","-")+"-result.json")).write_text(json.dumps({"uuid":key,"name":key,"status":event["status"]}))
        (OUT/"junit.xml").write_bytes(ET.tostring(root));self.assertEqual(len({e["id"] for e in events}),18)
        self.assertEqual({x.attrib["name"] for x in ET.parse(OUT/"junit.xml").getroot()},{e["id"] for e in events})
        save("exp08",{"events":events,"scope":"synthetic report prototype; Allure schema and teardown validation pending"})
if __name__=="__main__":unittest.main()
