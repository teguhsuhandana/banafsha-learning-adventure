package id.banafsha.learning;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

/** Jembatan dari halaman BANAFSHA ke aplikasi Android. */
public class BanafshaNative {
  private final Context context;

  BanafshaNative(Context context) {
    this.context = context;
  }

  private SharedPreferences prefs() {
    return context.getSharedPreferences(PengingatService.PREFS, Context.MODE_PRIVATE);
  }

  /** Dipanggil saat anak menjawab soal dengan benar: beri waktu bonus 10 menit. */
  @JavascriptInterface
  public void jawabBenar() {
    prefs().edit().putLong("bonus_sampai", System.currentTimeMillis() + 10L * 60_000L).apply();
  }

  /** Batas waktu pakai per hari dalam menit. 0 berarti tanpa batas. */
  @JavascriptInterface
  public void setBatas(int menit) {
    prefs().edit().putInt("batas", menit).apply();
  }

  @JavascriptInterface
  public int getBatas() {
    return prefs().getInt("batas", 30);
  }
}
