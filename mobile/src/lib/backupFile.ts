import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Crea el archivo y abre el menú de compartir para guardarlo en Drive, Archivos, correo… */
export async function saveBackup(name: string, content: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este dispositivo no permite compartir archivos.');
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Guardar respaldo' });
}

/** Contenido del archivo elegido, o null si se canceló. */
export async function openBackup(): Promise<string | null> {
  const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  return picked.canceled ? null : new File(picked.assets[0].uri).text();
}
