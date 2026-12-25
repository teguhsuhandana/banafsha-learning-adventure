package id.banafsha.learning;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.app.AppOpsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Process;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;
import java.util.Calendar;

/** Menghitung waktu pakai hari ini dan menampilkan layar penutup saat batas habis. */
public class PengingatService extends Service {
  static final String PREFS = "banafsha_batas";
  private static final String KANAL = "banafsha_pengingat";
  private final Handler handler = new Handler(Looper.getMainLooper());
  private View penutup;
  private WindowManager wm;

  private final Runnable cek = new Runnable() {
    @Override
    public void run() {
      try {
        periksa();
      } finally {
        handler.postDelayed(this, 3000);
      }
    }
  };

  static void mulai(Context c) {
    Intent i = new Intent(c, PengingatService.class);
    if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
    else c.startService(i);
  }

  static boolean punyaAksesPenggunaan(Context c) {
    AppOpsManager ops = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
    int mode = ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName());
    return mode == AppOpsManager.MODE_ALLOWED;
  }

  @Override
  public void onCreate() {
    super.onCreate();
    wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
      nm.createNotificationChannel(new NotificationChannel(KANAL, "Pengingat BANAFSHA", NotificationManager.IMPORTANCE_MIN));
      Notification n = new Notification.Builder(this, KANAL)
          .setContentTitle("BANAFSHA aktif")
          .setContentText("Mengatur waktu belajar")
          .setSmallIcon(android.R.drawable.ic_popup_reminder)
          .build();
      if (Build.VERSION.SDK_INT >= 34) {
        startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      } else {
        startForeground(1, n);
      }
    }
    handler.post(cek);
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
    int batas = p.getInt("batas", 30);
    long bonusSampai = p.getLong("bonus_sampai", 0L);
    long sekarang = System.currentTimeMillis();

    if (batas == 0 || sekarang < bonusSampai || !punyaAksesPenggunaan(this) || !bolehOverlay()) {
      sembunyikan();
      return;
    }
    // Kalau BANAFSHA sendiri sedang di depan, jangan tampilkan penutup.
    if (banafshaDidepan()) {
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
    return Build.VERSION.SDK_INT < 23 || android.provider.Settings.canDrawOverlays(this);
  }

  /** Total waktu di aplikasi lain sejak tengah malam, tidak termasuk BANAFSHA sendiri. */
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

  /** True jika proses BANAFSHA sendiri sedang tampil di depan. */
  private boolean banafshaDidepan() {
    android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
    for (android.app.ActivityManager.RunningAppProcessInfo info : am.getRunningAppProcesses()) {
      if (info.pid == Process.myPid()) {
        return info.importance == android.app.ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
      }
    }
    return false;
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
    if (penutup != null) return;
    TextView t = new TextView(this);
    t.setText("Waktu main hari ini sudah habis.\n\nKetuk di sini untuk belajar di BANAFSHA.");
    t.setTextSize(22);
    t.setGravity(Gravity.CENTER);
    t.setTextColor(Color.WHITE);
    t.setBackgroundColor(Color.parseColor("#E6192B4D"));
    t.setPadding(60, 60, 60, 60);
    t.setOnClickListener(new View.OnClickListener() {
      @Override
      public void onClick(View v) {
        Intent buka = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (buka != null) {
          buka.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
          startActivity(buka);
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
    penutup = t;
    wm.addView(penutup, lp);
  }

  private void sembunyikan() {
    if (penutup != null) {
      try {
        wm.removeView(penutup);
      } catch (IllegalArgumentException ignored) {
      }
      penutup = null;
    }
  }
}
