import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useApp } from '../src/store';
import { colors, Panel } from '../src/ui';

type Msg = { role: 'user' | 'assistant'; text: string };

function localAnswer(input: string, context: { alerts: number; zones: number }) {
  const q = input.toLowerCase();
  if (q.includes('zone') && q.includes('how many')) {
    return `There are ${context.zones} zones on the map. Stay vigilant.`;
  }
  if (q.includes('alerts') || q.includes('today')) {
    return `You have ${context.alerts} alerts in the feed. Acknowledge those that are handled.`;
  }
  if (q.includes('nearest') && q.includes('zone')) {
    return `Nearest zone is computed from your location; in this demo use the map to visually confirm proximity.`;
  }
  return `TAK Shield Assistant here. You can ask about zones, alerts, and safety tips.`;
}

export default function ChatScreen() {
  const { alerts, zones } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', text: 'How can I help with your mission?' }]);
  const [input, setInput] = useState('');

  const send = async () => {
    if (!input.trim()) return;
    const user: Msg = { role: 'user', text: input.trim() };
    setMsgs(m => [...m, user]);

    // Local smart response (hackathon-friendly)
    const reply = localAnswer(input, { alerts: alerts.length, zones: zones.length });

    // (Optional) OpenAI call: if you want, replace reply with API result.
    // Keep local reply for reliability in the hackathon.

    setMsgs(m => [...m, { role: 'assistant', text: reply }]);
    setInput('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, padding: 12 }}>
        <Panel>
          {msgs.map((m, i) => (
            <View key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', backgroundColor: m.role === 'user' ? '#1e3a31' : '#0f231c', padding: 10, marginVertical: 6, borderRadius: 12, maxWidth: '85%' }}>
              <Text style={{ color: '#e5efe9' }}>{m.text}</Text>
            </View>
          ))}
        </Panel>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 8, padding: 12 }}>
        <TextInput
          style={{ flex: 1, backgroundColor: '#0f231c', color: '#e5efe9', padding: 12, borderRadius: 12, borderColor: '#1e3a31', borderWidth: 1 }}
          placeholder="Ask about zones, alerts, safety…" placeholderTextColor="#9fb6ad"
          value={input} onChangeText={setInput}
        />
        <TouchableOpacity onPress={send} style={{ backgroundColor: '#1e3a31', paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' }}>
          <Text style={{ color: '#e5efe9', fontWeight: '700' }}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
