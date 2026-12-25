package io.github.miguelkometa.shirlyrics;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.InputStream;
import java.io.OutputStream;

/** Guarda un archivo en las carpetas públicas del teléfono (Android 10+), sin pedir permisos. */
@CapacitorPlugin(name = "Guardar")
public class GuardarPlugin extends Plugin {
    @PluginMethod
    public void guardar(PluginCall call) {
        String origen = call.getString("uri");
        String nombre = call.getString("name");
        String mime = call.getString("mime", "application/octet-stream");
        if (origen == null || nombre == null) { call.reject("Faltan datos"); return; }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) { call.reject("Requiere Android 10"); return; }

        String carpeta;
        Uri coleccion;
        if (mime.startsWith("video/")) {
            carpeta = "Movies/ShirLyrics";
            coleccion = MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
        } else if (mime.startsWith("image/")) {
            carpeta = "Pictures/ShirLyrics";
            coleccion = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        } else {
            carpeta = "Download/ShirLyrics";
            coleccion = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
        }

        ContentResolver cr = getContext().getContentResolver();
        ContentValues datos = new ContentValues();
        datos.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre);
        datos.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        datos.put(MediaStore.MediaColumns.RELATIVE_PATH, carpeta);
        datos.put(MediaStore.MediaColumns.IS_PENDING, 1);

        Uri destino = null;
        try {
            destino = cr.insert(coleccion, datos);
            if (destino == null) throw new Exception("No se pudo crear el archivo");
            try (InputStream in = cr.openInputStream(Uri.parse(origen));
                 OutputStream out = cr.openOutputStream(destino)) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) != -1; ) out.write(buf, 0, n);
            }
            datos.clear();
            datos.put(MediaStore.MediaColumns.IS_PENDING, 0);
            cr.update(destino, datos, null, null);
            call.resolve(new com.getcapacitor.JSObject().put("carpeta", carpeta));
        } catch (Exception e) {
            if (destino != null) cr.delete(destino, null, null);
            call.reject(e.getMessage(), e);
        }
    }
}
