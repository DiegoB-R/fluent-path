import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

export function useTheme() {
  return Colors[useColorScheme() ?? 'light'];
}

export function Screen({ children, scroll = true, top }: { children: ReactNode; scroll?: boolean; top?: ReactNode }) {
  const c = useTheme();
  const body = <View style={styles.inner}>{children}</View>;
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: c.background }}>
      {/* Contenido fijo arriba, por ejemplo el cronómetro del simulacro. */}
      {top ? <View style={[styles.inner, { paddingTop: 4 }]}>{top}</View> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

type TProps = { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; numberOfLines?: number };

export function Title({ children, style }: TProps) {
  const c = useTheme();
  return <Text style={[styles.title, { color: c.text }, style]}>{children}</Text>;
}

export function Heading({ children, style }: TProps) {
  const c = useTheme();
  return <Text style={[styles.heading, { color: c.text }, style]}>{children}</Text>;
}

export function Body({ children, style, muted, numberOfLines }: TProps) {
  const c = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[styles.body, { color: muted ? c.muted : c.text }, style]}>
      {children}
    </Text>
  );
}

export function Note({ children, style }: TProps) {
  const c = useTheme();
  return <Text style={[styles.note, { color: c.muted }, style]}>{children}</Text>;
}

/** Texto con **negritas** al estilo Markdown. */
export function RichText({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const c = useTheme();
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Text style={[styles.body, { color: c.text }, style]}>
      {parts.map((p, i) =>
        p.startsWith('**') ? (
          <Text key={i} style={{ fontWeight: '700' }}>
            {p.slice(2, -2)}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

export function Card({ children, highlight, style }: { children: ReactNode; highlight?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[styles.card, { borderColor: highlight ? c.text : c.line }, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  ghost,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  ghost?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: c.text, backgroundColor: ghost ? 'transparent' : c.text, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        style,
      ]}>
      <Text style={[styles.buttonText, { color: ghost ? c.text : c.background }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

/** Barra de 0 a 1. Con `marker` dibuja una línea (por ejemplo, el B2). */
export function Bar({ value, good, marker }: { value: number | null; good?: boolean; marker?: number }) {
  const c = useTheme();
  const pct = Math.round(Math.max(0, Math.min(1, value ?? 0)) * 100);
  return (
    <View style={[styles.bar, { backgroundColor: c.line }]}>
      <View style={{ width: `${pct}%`, height: 10, borderRadius: 5, backgroundColor: good ? c.slate : c.red }} />
      {marker != null && <View style={[styles.marker, { left: `${marker * 100}%`, backgroundColor: c.text }]} />}
    </View>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  const c = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: c.panel }]}>
      <Text style={{ color: c.text, fontSize: 13 }}>{children}</Text>
    </View>
  );
}

const LETTERS = 'ABCDEF';

/** Opción de respuesta: marca en pizarra la correcta y en rojo la equivocada una vez contestada. */
export function Option({
  index,
  label,
  onPress,
  state,
}: {
  index: number;
  label: string;
  onPress: () => void;
  state: 'idle' | 'picked' | 'right' | 'wrong' | 'locked';
}) {
  const c = useTheme();
  const border = state === 'right' ? c.slate : state === 'wrong' ? c.red : state === 'picked' ? c.text : c.line;
  const bg = state === 'right' ? c.slate + '22' : state === 'wrong' ? c.red + '1f' : state === 'picked' ? c.panel : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: state === 'picked' }}
      disabled={state !== 'idle' && state !== 'picked'}
      onPress={onPress}
      style={({ pressed }) => [styles.option, { borderColor: border, backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}>
      <View style={[styles.letter, { borderColor: c.text }]}>
        <Text style={{ color: c.text, fontWeight: '700', fontSize: 13 }}>{LETTERS[index]}</Text>
      </View>
      <Text style={[styles.body, { color: c.text, flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}

export function Feedback({ ok, title, text }: { ok: boolean; title: string; text: string }) {
  const c = useTheme();
  return (
    <View style={[styles.feedback, { borderLeftColor: ok ? c.slate : c.red, backgroundColor: c.panel }]}>
      <Text style={[styles.body, { color: c.text, fontWeight: '700' }]}>{title}</Text>
      <Text style={[styles.body, { color: c.text }]}>{text}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  scroll: { paddingBottom: 40 },
  inner: { paddingHorizontal: 18, paddingTop: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  title: { fontSize: 30, fontWeight: '700', lineHeight: 34, marginBottom: 6, fontFamily: 'serif' },
  heading: { fontSize: 19, fontWeight: '700', marginBottom: 6 },
  body: { fontSize: 16, lineHeight: 23 },
  note: { fontSize: 14, lineHeight: 20, marginVertical: 4 },
  card: { borderWidth: 1.5, borderRadius: 12, padding: 16, marginVertical: 8 },
  button: { minHeight: 48, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 12 },
  bar: { height: 10, borderRadius: 5, marginVertical: 6, position: 'relative' },
  marker: { position: 'absolute', top: -4, width: 2, height: 18 },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, marginRight: 6, marginBottom: 6 },
  option: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderWidth: 1.5, borderRadius: 10, padding: 12, marginBottom: 8, minHeight: 50 },
  letter: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  feedback: { borderLeftWidth: 4, padding: 12, borderRadius: 8, marginTop: 10 },
  big: { fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'], marginVertical: 6 },
  input: { borderWidth: 1.5, borderRadius: 10, padding: 12, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' },
});
