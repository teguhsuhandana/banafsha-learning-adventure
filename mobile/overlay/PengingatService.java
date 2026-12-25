package id.banafsha.learning;

import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.app.AppOpsManager;
import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Process;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;
import java.util.Calendar;

/** Menghitung waktu pakai hari ini dan menampilkan layar penutup saat batas habis. Tidak memakai foreground service. */
public class PengingatService extends Service {
  static final String PREFS = "banafsha_batas";
  private final Handler handler = new Handler(Looper.getMainLooper());
  private View penutup;
  private WindowManager wm;

  private final Runnable cek = new Runnable() {
    @Override
    public void run() {
      try {
        periksa();
      } catch (Throwable ignored) {
        // Error di sini tidak boleh menutup aplikasi.
      } finally {
        handler.postDelayed(this, 3000);
      }
    }
  };

  static void mulai(Context c) {
    c.startService(new Intent(c, PengingatService.class));
  }

  static boolean punyaAksesPenggunaan(Context c) {
    try {
      AppOpsManager ops = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
      int mode = ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName());
      return mode == AppOpsManager.MODE_ALLOWED;
    } catch (Throwable e) {
      return false;
    }
  }

  @Override
  public void onCreate() {
    super.onCreate();
    try {
      wm = (WindowManager) getSystemService(WINDOW_SERVICE);
      handler.post(cek);
    } catch (Throwable ignored) {
    }
  }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    return START_STICKY;
  }

  @Override
  public IBinder onBind(Intent intent) {
    return null;
  }

  @Override
  public void onDestroy() {
    handler.removeCallbacks(cek);
    sembunyikan();
    super.onDestroy();
  }

  private void periksa() {
    SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
    int misi = p.getInt("misi", 0);
    int batas = p.getInt("batas", 30);
    long bonusSampai = p.getLong("bonus_sampai", 0L);
    long sekarang = System.currentTimeMillis();

    if (!punyaAksesPenggunaan(this) || !bolehOverlay()) {
      sembunyikan();
      return;
    }
    if (banafshaDidepan()) {
      sembunyikan();
      return;
    }
    // Misi harian aktif: layar penutup tampil sampai soal selesai, tanpa menunggu batas waktu.
    if (misi > 0) {
      tampilkan();
      return;
    }
    if (batas == 0 || sekarang < bonusSampai) {
      sembunyikan();
      return;
    }
    String depan = aplikasiDepan();
    if (depan == null || depan.equals(getPackageName())) {
      sembunyikan();
      return;
    }
    if (pakaiHariIni() >= batas * 60_000L) tampilkan();
    else sembunyikan();
  }

  private boolean bolehOverlay() {
    return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(this);
  }

  /** True jika proses BANAFSHA sendiri sedang tampil di depan. */
  private boolean banafshaDidepan() {
    ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
    for (ActivityManager.RunningAppProcessInfo info : am.getRunningAppProcesses()) {
      if (info.pid == Process.myPid()) {
        return info.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
      }
    }
    return false;
  }

  /** Total waktu di aplikasi lain sejak tengah malam, tidak termasuk BANAFSHA dan sistem. */
  private long pakaiHariIni() {
    UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
    Calendar awal = Calendar.getInstance();
    awal.set(Calendar.HOUR_OF_DAY, 0);
    awal.set(Calendar.MINUTE, 0);
    awal.set(Calendar.SECOND, 0);
    awal.set(Calendar.MILLISECOND, 0);
    long total = 0;
    for (UsageStats s : usm.queryAndAggregateUsageStats(awal.getTimeInMillis(), System.currentTimeMillis()).values()) {
      if (s.getPackageName().equals(getPackageName())) continue;
      if (s.getPackageName().startsWith("com.android.systemui")) continue;
      total += s.getTotalTimeInForeground();
    }
    return total;
  }

  /** Aplikasi lain yang terakhir tampil di depan, dari kejadian satu menit terakhir. */
  private String aplikasiDepan() {
    UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
    long now = System.currentTimeMillis();
    UsageEvents ev = usm.queryEvents(now - 60_000, now);
    UsageEvents.Event e = new UsageEvents.Event();
    String terakhir = null;
    while (ev.hasNextEvent()) {
      ev.getNextEvent(e);
      if (e.getEventType() == UsageEvents.Event.MOVE_TO_FOREGROUND) terakhir = e.getPackageName();
    }
    return terakhir;
  }

  private void tampilkan() {
    if (penutup != null || wm == null) return;
    TextView t = new TextView(this);
    t.setText("Waktunya belajar dulu!\n\nKerjakan 5 soal di BANAFSHA, lalu kamu boleh main lagi.\n\nKetuk di sini untuk mulai.");
    t.setTextSize(22);
    t.setGravity(Gravity.CENTER);
    t.setTextColor(Color.WHITE);
    t.setBackgroundColor(Color.parseColor("#E6192B4D"));
    t.setPadding(60, 60, 60, 60);
    t.setOnClickListener(new View.OnClickListener() {
      @Override
      public void onClick(View v) {
        try {
          Intent buka = getPackageManager().getLaunchIntentForPackage(getPackageName());
          // Tandai misi 5 soal, lalu buka BANAFSHA.
          SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
          if (p.getInt("misi", 0) == 0) p.edit().putInt("misi", 5).apply();
          if (buka != null) {
            buka.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            startActivity(buka);
          }
        } catch (Throwable ignored) {
        }
      }
    });
    int tipe = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
    WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.MATCH_PARENT,
        tipe,
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT);
    try {
      wm.addView(t, lp);
      penutup = t;
    } catch (Throwable ignored) {
      penutup = null;
    }
  }

  private void sembunyikan() {
    if (penutup != null && wm != null) {
      try {
        wm.removeView(penutup);
      } catch (Throwable ignored) {
      }
      penutup = null;
    }
  }
}
