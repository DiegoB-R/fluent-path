import * as DocumentPicker from 'expo-document-picker';

export async function saveBackup(name: string, content: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function openBackup(): Promise<string | null> {
  const picked = await DocumentPicker.getDocumentAsync({ base64: false });
  return picked.canceled ? null : ((await picked.assets[0].file?.text()) ?? null);
}
