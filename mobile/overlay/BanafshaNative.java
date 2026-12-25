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

  /** Jawaban benar: mengurangi misi harian. Setelah misi selesai, beri bonus 10 menit. */
  @JavascriptInterface
  public void jawabBenar() {
    SharedPreferences p = prefs();
    int misi = p.getInt("misi", 0);
    SharedPreferences.Editor ed = p.edit();
    if (misi > 0) {
      misi--;
      ed.putInt("misi", misi);
      if (misi == 0) ed.putLong("bonus_sampai", System.currentTimeMillis() + 10L * 60_000L);
    } else {
      ed.putLong("bonus_sampai", System.currentTimeMillis() + 10L * 60_000L);
    }
    ed.apply();
  }

  /** Jumlah soal yang masih harus dikerjakan (0 berarti tidak ada misi). */
  @JavascriptInterface
  public int getMisi() {
    return prefs().getInt("misi", 0);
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
