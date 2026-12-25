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

  /** Titik awal hitungan jatah hari ini (total pemakaian saat misi selesai). Nol jika belum ada atau hari baru. */
  static long dasarHariIni(SharedPreferences p) {
    if (!hariIni().equals(p.getString("dasar_tgl", ""))) return 0L;
    return p.getLong("dasar_ms", 0L);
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
      // Misi selesai: jatah baru dihitung dari sekarang, sebesar batas di pengaturan.
      long sekarang = PengingatService.pakaiHariIni(context);
      ed.putString("dasar_tgl", hariIni()).putLong("dasar_ms", sekarang);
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
