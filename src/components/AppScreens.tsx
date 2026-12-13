import {
  QrCode,
  Radar,
  Hash,
  Globe,
  CheckCircle2,
  Sun,
  CloudSun,
  CloudRain,
  Shirt,
  Car,
  Thermometer,
  Umbrella,
  Search,
  Wifi,
  BatteryFull,
  Signal,
} from 'lucide-react';

function StatusBar({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between px-5 pt-2.5 pb-1 text-[9px] font-semibold ${
        light ? 'text-white' : 'text-slate-800'
      }`}
    >
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <Signal className="w-2.5 h-2.5" />
        <Wifi className="w-2.5 h-2.5" />
        <BatteryFull className="w-3 h-3" />
      </span>
    </div>
  );
}

/** TronClass-Plus 示意界面 */
export function TronClassScreen() {
  return (
    <div className="h-full flex flex-col bg-slate-50 text-slate-800">
      <div className="bg-gradient-to-br from-sky-500 to-indigo-500 text-white pb-8">
        <StatusBar light />
        <div className="px-4 pt-2">
          <div className="text-[9px] opacity-80">重庆邮电大学</div>
          <div className="text-[15px] font-bold tracking-tight">TronClass Plus</div>
        </div>
      </div>

      <div className="-mt-6 mx-3 rounded-2xl bg-white shadow-md p-3 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-white text-[11px] font-bold">
          J
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold">统一认证 · 已登录</div>
          <div className="text-[8px] text-slate-400">会话有效 · CAS Cookie</div>
        </div>
        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-600">在线</span>
      </div>

      <div className="flex flex-col items-center mt-4">
        <div className="relative w-[86px] h-[86px] rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 shadow-lg shadow-indigo-300/50 flex flex-col items-center justify-center text-white">
          <span className="absolute inset-0 rounded-full border-2 border-white/40 phone-pulse" />
          <QrCode className="w-7 h-7" />
          <span className="text-[9px] font-semibold mt-1">扫码签到</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mx-3 mt-4">
        {[
          { icon: Hash, label: '数字签到' },
          { icon: Radar, label: '雷达点名' },
          { icon: Globe, label: '课程门户' },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="rounded-xl bg-white shadow-sm py-2 flex flex-col items-center gap-1">
            <Icon className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[8px] text-slate-600">{label}</span>
          </div>
        ))}
      </div>

      <div className="mx-3 mt-3 rounded-xl bg-white shadow-sm p-2.5 space-y-1.5">
        <div className="text-[9px] font-semibold text-slate-500">最近签到</div>
        {[
          ['移动应用开发', '08:02'],
          ['高等数学', '昨天 10:05'],
        ].map(([course, time]) => (
          <div key={course} className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span className="text-[9px] flex-1">{course}</span>
            <span className="text-[8px] text-slate-400">{time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** SunnyWeather 示意界面 */
export function SunnyWeatherScreen() {
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-sky-400 via-sky-300 to-amber-200 text-white">
      <StatusBar light />
      <div className="mx-3 mt-1 flex items-center gap-1.5 rounded-full bg-white/25 backdrop-blur px-2.5 py-1">
        <Search className="w-2.5 h-2.5" />
        <span className="text-[8px] opacity-90">搜索全球城市数据</span>
      </div>

      <div className="flex flex-col items-center mt-5">
        <div className="text-[12px] font-semibold">重庆市</div>
        <div className="flex items-start">
          <span className="text-[54px] font-extralight leading-none">18</span>
          <span className="text-[18px] mt-1">°</span>
        </div>
        <div className="text-[9px] opacity-90">晴 | 空气指数 42</div>
        <Sun className="w-9 h-9 mt-2 text-amber-200 phone-spin-slow" />
      </div>

      <div className="mx-3 mt-4 rounded-2xl bg-white/25 backdrop-blur p-2.5 space-y-1.5">
        <div className="text-[9px] font-semibold opacity-90">预报</div>
        {[
          { day: '今天', icon: Sun, range: '12° ~ 19°' },
          { day: '明天', icon: CloudSun, range: '11° ~ 17°' },
          { day: '后天', icon: CloudRain, range: '9° ~ 14°' },
        ].map(({ day, icon: Icon, range }) => (
          <div key={day} className="flex items-center text-[9px]">
            <span className="w-8">{day}</span>
            <Icon className="w-3 h-3 mx-auto" />
            <span className="w-14 text-right">{range}</span>
          </div>
        ))}
      </div>

      <div className="mx-3 mt-2.5 rounded-2xl bg-white/25 backdrop-blur p-2.5">
        <div className="text-[9px] font-semibold opacity-90 mb-1.5">生活指数</div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { icon: Thermometer, label: '感冒', value: '少发' },
            { icon: Shirt, label: '穿衣', value: '舒适' },
            { icon: Umbrella, label: '紫外线', value: '中等' },
            { icon: Car, label: '洗车', value: '适宜' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-1">
              <Icon className="w-3 h-3" />
              <span className="text-[8px] opacity-80">{label}</span>
              <span className="text-[8px] font-semibold ml-auto">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
