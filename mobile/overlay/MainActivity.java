package id.banafsha.learning;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    // Minta izin tampil di atas aplikasi lain jika belum diberikan.
    if (!Settings.canDrawOverlays(this)) {
      Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()));
      startActivity(i);
    }
    // Minta izin akses penggunaan aplikasi (untuk menghitung waktu pakai).
    if (!PengingatService.punyaAksesPenggunaan(this)) {
      startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));
    }
    PengingatService.mulai(this);
  }

  @Override
  public void onStart() {
    super.onStart();
    getBridge().getWebView().addJavascriptInterface(new BanafshaNative(this), "BanafshaNative");
  }
}
