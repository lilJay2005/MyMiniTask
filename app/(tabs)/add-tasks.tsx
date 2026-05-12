import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { addTask, type TaskStatus } from '@/lib/database';

const STATUS_OPTIONS: TaskStatus[] = ['Pending', 'In Progress', 'Done'];

export default function AddTaskScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [saving, setSaving] = useState(false);

  const onSaveTask = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Validation', 'Please provide both title and description.');
      return;
    }

    setSaving(true);
    try {
      await addTask({
        title: title.trim(),
        description: description.trim(),
        status,
      });
      router.replace('/tasks');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.heading}>Create New Task</Text>
        <Text style={styles.subheading}>Fill in the details below.</Text>

        <Text style={styles.label}>Task Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Enter task title"
          style={styles.input}
        />

        <Text style={styles.label}>Task Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Enter task description"
          multiline
          style={[styles.input, styles.multiline]}
        />

        <Text style={styles.label}>Status</Text>
        <View style={styles.statusContainer}>
          {STATUS_OPTIONS.map((option) => {
            const selected = option === status;
            return (
              <Pressable
                key={option}
                onPress={() => setStatus(option)}
                style={[styles.statusOption, selected && styles.statusSelected]}>
                <Text style={[styles.statusText, selected && styles.statusTextSelected]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.saveButton} onPress={() => void onSaveTask()} disabled={saving}>
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Task'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  subheading: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
    color: '#1e293b',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
    backgroundColor: '#ffffff',
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  statusOption: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  statusSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  statusText: {
    color: '#374151',
  },
  statusTextSelected: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
