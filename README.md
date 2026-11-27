# 小小星图 · Little Atlas

12 个关于日常的小问题，给 0–4 岁的宝宝读一张未来的星图。

纯前端，无后端，无账号，所有计算在浏览器里完成。

---

## 运行

```powershell
npm install
npm run dev
```

打开 http://127.0.0.1:5180

```powershell
npm run build      # 产物在 dist/，可直接静态托管
npm run preview
```

## 线上地址

- GitHub Pages：<https://1parado.github.io/little-atlas/>
- 图片加速：生产环境的 `public/art/*` 走 jsDelivr，并固定引用 `art-v1` tag（见 `src/lib/asset.ts`）；每张图按 640/960/1600 三档 WebP/AVIF 通过 `srcset` 加载，本地开发仍走项目内图片。
- 部署方式：推送到 `main` 后由 `.github/workflows/deploy.yml` 自动构建并发布。

## 结构

```
src/
├─ App.tsx              状态机：星门 → 坐标 → 答题 → 呼吸 → 解读 → 星图 → 海报 / 图鉴
├─ screens/             七个页面
├─ components/          Astrolabe 星盘 · Constellation 星座 · ArtFrame 图片卡 · Lightbox 灯箱 · TiltLayer 视差
├─ data/
│  ├─ questions.ts      12 题 + 每个选项的四维权重
│  └─ careers.ts        8 个职业：原型中心、文案、星座坐标、配图描述
├─ lib/
│  ├─ scoring.ts        评分（z 分数 / 百分位 / 最近邻）
│  ├─ gyro.ts           陀螺仪数据源（iOS 权限、平滑、rAF 合并）
│  ├─ useTilt3D.ts      把倾斜写成 CSS 变量的 hook
│  ├─ poster.ts         1080×1440 海报的 Canvas 绘制
│  └─ birth.ts          节气 / 月龄 / 季节
└─ styles/theme.css     全部视觉与动效
```

## 三个可调的地方

**改题目**：`src/data/questions.ts`。每个选项的 `w` 是四个维度的加减分（`q` 好奇 / `o` 秩序 / `c` 联结 / `s` 感官），`echo` 会原样出现在结果页当证据。

**改职业文案**：`src/data/careers.ts`。`{name}` 是小名、`{he}` 是「TA」，都通过 `fill()` 替换。

**改职业倾向**：`center` 是四轴 z 分数空间里的原型位置。改完之后可以用下面的脚本验证八个职业是否都还能被抽到：

```js
// 在浏览器控制台执行（dev 模式）
const m = await import('/src/lib/scoring.ts')
const q = await import('/src/data/questions.ts')
const c = {}
for (let n = 0; n < 3 ** 12; n++) {
  let x = n, a = {}
  for (const qq of q.QUESTIONS) { a[qq.id] = qq.options[x % 3].id; x = Math.floor(x / 3) }
  const r = m.score(a); c[r.career.id] = (c[r.career.id] || 0) + 1
}
console.table(c)
```

## 配图

`public/art/*.jpg`，16:10、1600×1000。缺图会自动退化成星座占位，不会破版。文件名与画面描述见 `public/art/README.md`。

新增或替换原图后运行 `npm run art:build`（需要 ImageMagick），会生成 `*-640/960/1600.{webp,avif}`。随后把 `src/lib/asset.ts` 里的 `GH_REF` 升到新 tag 并推送该 tag；不要直接覆盖旧 tag，否则 CDN 缓存不会刷新。

## 陀螺仪

- iOS 13+ 需要用户手势授权；目前页面不显示「倾斜手机」提示胶囊，视差以鼠标/触摸为主。
- 桌面端自动降级为跟随鼠标。
- `prefers-reduced-motion` 下全部关闭。

## 兼容

`backdrop-filter` 不可用时降级为半透明实色 + 内发光；页面本身不依赖它才能读。移动端 375、桌面 1440 两档都做过走查。
