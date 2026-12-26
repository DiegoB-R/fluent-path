import * as Clipboard from 'expo-clipboard';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { TextInput } from 'react-native';

import { Body, Button, Card, Heading, Note, Row, styles, useTheme } from '@/src/components/ui';
import { CLAUDE_URL, chatPrompt, parseChatReply } from '@/src/lib/claudeChat';
import type { GradeResult } from '@/src/lib/types';

type Props = { task: Parameters<typeof chatPrompt>[0]; disabled: boolean; onResult: (r: GradeResult) => void };

/** Calificación con el chat de Claude, sin API: copiar las instrucciones, pegarlas allá y traer el resultado. */
export function ClaudeChat({ task, disabled, onResult }: Props) {
  const c = useTheme();
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState<string | null>(null);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(chatPrompt(task));
      setMessage('Copiado. Pégalo en Claude, copia su respuesta y vuelve aquí.');
    } catch {
      setMessage('No se pudo copiar. Revisa el permiso del portapapeles.');
    }
  };

  const read = (reply: string) => {
    try {
      const result = parseChatReply(reply, task);
      setMessage('');
      setManual(null);
      onResult(result);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'No se pudo leer el resultado.');
    }
  };

  const paste = async () => {
    const reply = await Clipboard.getStringAsync().catch(() => '');
    if (reply.trim()) return read(reply);
    // Sin permiso para leer el portapapeles: se pega a mano.
    setManual((m) => m ?? '');
    setMessage('No pude leer el portapapeles. Pega aquí la respuesta de Claude.');
  };

  return (
    <Card>
      <Heading>Calificar con Claude, gratis</Heading>
      <Note>1. Copia tu respuesta. 2. Pégala en el chat de Claude. 3. Copia lo que conteste y pégalo aquí.</Note>
      <Row style={{ marginTop: 6 }}>
        <Button label="Copiar para Claude" disabled={disabled} onPress={copy} />
        <Button label="Abrir Claude" ghost onPress={() => void WebBrowser.openBrowserAsync(CLAUDE_URL)} />
        <Button label="Pegar resultado" ghost disabled={disabled} onPress={paste} />
      </Row>
      {message ? <Body style={{ marginTop: 10 }}>{message}</Body> : null}
      {manual != null && (
        <>
          <TextInput
            multiline
            value={manual}
            onChangeText={setManual}
            accessibilityLabel="Respuesta de Claude"
            placeholder="Pega aquí la respuesta"
            placeholderTextColor={c.muted}
            style={[styles.input, { color: c.text, borderColor: c.line, minHeight: 90, marginVertical: 10 }]}
          />
          <Button label="Usar este resultado" disabled={disabled || !manual.trim()} onPress={() => read(manual)} />
        </>
      )}
    </Card>
  );
}
