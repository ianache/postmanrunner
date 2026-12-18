import contextlib
import csv
import io
import json
import sqlite3
import unittest
import openpyxl
import yaml

def normalize(rows):
    if not isinstance(rows,list) or not rows:
        raise ValueError("empty or invalid dataset")
    result=[]
    for row in rows:
        if not isinstance(row,dict) or set(row)!={"id","name"}:
            raise ValueError("invalid schema")
        if isinstance(row["id"],bool) or not isinstance(row["id"],(int,str)):
            raise ValueError("invalid id")
        if not isinstance(row["name"],str) or not row["name"].strip():
            raise ValueError("invalid name")
        result.append({"id":int(row["id"]),"name":row["name"]})
    return result

def read_csv(text):
    reader=csv.DictReader(io.StringIO(text),strict=True)
    if reader.fieldnames!=["id","name"]:raise ValueError("header")
    return normalize(list(reader))

def read_excel(data):
    with io.BytesIO(data) as stream:
        book=openpyxl.load_workbook(stream,read_only=True)
        try:
            rows=list(book.active.values)
            if not rows or rows[0]!=("id","name"):raise ValueError("header")
            return normalize([dict(zip(rows[0],r)) for r in rows[1:]])
        finally:book.close()

def workbook(rows):
    book=openpyxl.Workbook()
    for row in rows:book.active.append(row)
    b=io.BytesIO();book.save(b);return b.getvalue()

class NegativeCorpus(unittest.TestCase):
    def test_csv(self):
        for text in ["id,name\n","id,other\n1,a","id,name\nx,a","id,name\n1,"]:
            with self.subTest(text=text),self.assertRaises(ValueError):read_csv(text)
    def test_excel(self):
        for rows in [[["id","name"]],[["id","other"],[1,"a"]],[["id","name"],["x","a"]],[["id","name"],[1,None]]]:
            with self.subTest(rows=rows),self.assertRaises(ValueError):read_excel(workbook(rows))
    def test_json(self):
        for text in ["[]","{}","[{","[{\"id\":true,\"name\":\"a\"}]"]:
            with self.subTest(text=text),self.assertRaises(ValueError):normalize(json.loads(text))
    def test_yaml(self):
        for text in ["[]","{}","- id: x\n  name: a","- id: 1\n  name: null"]:
            with self.subTest(text=text),self.assertRaises(ValueError):normalize(yaml.safe_load(text))
    def test_sql(self):
        with contextlib.closing(sqlite3.connect(":memory:")) as db:
            db.execute("create table data(id integer,name text)")
            db.execute("pragma query_only=on")
            for statement in ["insert into data values(1,'a')","delete from data","drop table data","select missing from data"]:
                with self.subTest(statement=statement),self.assertRaises(sqlite3.OperationalError):db.execute(statement)
EXPECTED=[{"id":1,"name":"a"},{"id":2,"name":"b"}]

class PositiveCorpus(unittest.TestCase):
    def test_csv(self):
        self.assertEqual(read_csv("id,name\n1,a\n2,b\n"),EXPECTED)
    def test_excel(self):
        self.assertEqual(read_excel(workbook([["id","name"],[1,"a"],[2,"b"]])),EXPECTED)
    def test_json(self):
        self.assertEqual(normalize(json.loads('[{"id":1,"name":"a"},{"id":"2","name":"b"}]')),EXPECTED)
    def test_yaml(self):
        self.assertEqual(normalize(yaml.safe_load("- id: 1\n  name: a\n- id: 2\n  name: b\n")),EXPECTED)
    def test_sql_select_is_allowed(self):
        with contextlib.closing(sqlite3.connect(":memory:")) as db:
            db.execute("create table data(id integer,name text)")
            db.execute("insert into data values(1,'a'),(2,'b')")
            db.execute("pragma query_only=on")
            rows=db.execute("select id,name from data order by id").fetchall()
            self.assertEqual(normalize([{"id":r[0],"name":r[1]} for r in rows]),EXPECTED)

if __name__=="__main__":unittest.main(verbosity=2)
