package id.banafsha.learning;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Jembatan dari halaman BANAFSHA ke aplikasi Android. */
public class BanafshaNative {
  private final Context context;

  BanafshaNative(Context context) {
    this.context = context;
  }

  private SharedPreferences prefs() {
    return context.getSharedPreferences(PengingatService.PREFS, Context.MODE_PRIVATE);
  }

  static String hariIni() {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
  }

  /** Tambahan menit pakai hari ini (dari misi yang sudah selesai). Otomatis nol di hari baru. */
  static int bonusHariIni(SharedPreferences p) {
    if (!hariIni().equals(p.getString("bonus_tgl", ""))) return 0;
    return p.getInt("bonus_menit", 0);
  }

  /** Jawaban benar: mengurangi misi. Saat misi selesai, beri jatah baru sebesar batas waktu. */
  @JavascriptInterface
  public void jawabBenar() {
    SharedPreferences p = prefs();
    int misi = p.getInt("misi", 0);
    if (misi <= 0) return;
    misi--;
    SharedPreferences.Editor ed = p.edit().putInt("misi", misi);
    if (misi == 0) {
      int batas = p.getInt("batas", 30);
      int bonus = bonusHariIni(p) + batas;
      ed.putString("bonus_tgl", hariIni()).putInt("bonus_menit", bonus);
    }
    ed.apply();
  }

  /** Jumlah soal benar yang masih harus dikerjakan (0 berarti tidak ada misi). */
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
