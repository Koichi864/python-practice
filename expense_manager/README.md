# 支出ノート

FlaskとSQLiteで動く、シンプルな支出管理アプリです。

## 起動方法

```powershell
cd expense_manager
py -3.13 -m pip install -r requirements.txt
py -3.13 app.py
```

ブラウザで `http://127.0.0.1:5001` を開きます。入力したデータは
`expenses.db` に保存されます。

## テスト

```powershell
py -3.13 -m pytest
```

`python` コマンドが見つからない場合も、このPCでは `py -3.13` を使用できます。
