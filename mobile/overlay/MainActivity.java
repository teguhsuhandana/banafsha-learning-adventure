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
    try {
      if (!Settings.canDrawOverlays(this)) {
        startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
      }
      if (!PengingatService.punyaAksesPenggunaan(this)) {
        startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));
      }
    } catch (Throwable ignored) {
      // Jangan sampai membuat aplikasi berhenti.
    }
    try {
      PengingatService.mulai(this);
    } catch (Throwable ignored) {
      // Layanan pengingat boleh gagal; aplikasi utama tetap jalan.
    }
  }

  @Override
  public void onStart() {
    super.onStart();
    try {
      if (getBridge() != null && getBridge().getWebView() != null) {
        getBridge().getWebView().addJavascriptInterface(new BanafshaNative(this), "BanafshaNative");
      }
    } catch (Throwable ignored) {
      // Jembatan opsional.
    }
  }
}
