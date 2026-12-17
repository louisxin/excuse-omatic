# 借口生成器 3000（excuse-omatic）

一个零依赖 Node.js 小站：静态前端 + 后端 API，演示「写代码 → 自动测试 → 自动部署到自建服务器 → 线上验收 → 回滚」的完整 CI/CD 流程。

## 架构

- `public/`：前端静态文件，由 Nginx 直接提供
- `src/server.js`：零依赖 Node HTTP API（`/api/health`、`/api/version`、`/api/excuse`），只监听 `127.0.0.1:3000`
- `test/`：`node --test` 单元测试
- `deploy/excuse-omatic.nginx.conf`：Nginx 站点配置（静态 + `/api/` 反代）
- `deploy/excuse-omatic.service`：systemd 单元
- `deploy/sudoers-excuse-omatic`：自托管 runner 的最小 sudoers 权限
- `.github/workflows/deploy.yml`：GitHub Actions 流水线
  - `test`：云端 runner 跑单元测试
  - `deploy`：`needs: test`，仅在 push 到 main 且测试通过后，由虚拟机上的 self-hosted runner 本机部署（rsync 代码与前端 → 写 `APP_VERSION` → 重启服务 → 健康检查 → 经 Nginx 线上验收）；带 `concurrency` 串行排队与 `git ls-remote` 版本一致性校验

## 本地运行

```bash
node --test
node src/server.js
# 打开 http://127.0.0.1:3000/api/health
```

## 服务器一次性配置

约定：应用目录 `/opt/excuse-omatic`，站点根目录 `/var/www/excuse-omatic`，服务用户 `www-data`，机内 Node 放在 `/usr/local/bin/node`。

```bash
sudo mkdir -p /opt/excuse-omatic /var/www/excuse-omatic
sudo chown -R lx:www-data /opt/excuse-omatic /var/www/excuse-omatic
sudo chmod 755 /opt/excuse-omatic /var/www/excuse-omatic

sudo install -m 644 deploy/excuse-omatic.service /etc/systemd/system/excuse-omatic.service
sudo systemctl daemon-reload && sudo systemctl enable excuse-omatic

sudo install -m 644 deploy/excuse-omatic.nginx.conf /etc/nginx/sites-available/excuse-omatic
sudo ln -sfn /etc/nginx/sites-available/excuse-omatic /etc/nginx/sites-enabled/excuse-omatic
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo visudo -cf deploy/sudoers-excuse-omatic
sudo install -m 440 deploy/sudoers-excuse-omatic /etc/sudoers.d/excuse-omatic
```

## 部署流水线

push 到 `main` 后：`test`（ubuntu-24.04）→ `deploy`（`[self-hosted, linux, x64]`）→ 线上 `http://192.168.211.130`。可通过 `http://192.168.211.130/api/version` 确认线上运行的提交号。

回滚：`git revert <bad-sha> && git push`（回滚本身也是一次提交，会走完整流水线）。
