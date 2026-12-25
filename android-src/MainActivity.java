package io.github.miguelkometa.shirlyrics;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GuardarPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
