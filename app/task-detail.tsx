import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { getTaskById, type Task } from '@/lib/database';

export default function TaskDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTask = async () => {
      const taskId = Number(params.id);
      if (!taskId) {
        setLoading(false);
        return;
      }

      try {
        const foundTask = await getTaskById(taskId);
        setTask(foundTask ?? null);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadTask();
  }, [params.id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Task not found.</Text>
      </View>
    );
  }

  const statusColor =
    task.status === 'Done' ? '#16a34a' : task.status === 'In Progress' ? '#d97706' : '#2563eb';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.heading}>Task Details</Text>

        <Text style={styles.label}>Task ID</Text>
        <Text style={styles.value}>#{task.id}</Text>

        <Text style={styles.label}>Task Title</Text>
        <Text style={styles.value}>{task.title}</Text>

        <Text style={styles.label}>Task Description</Text>
        <Text style={styles.value}>{task.description}</Text>

        <Text style={styles.label}>Status</Text>
        <Text style={[styles.value, { color: statusColor, fontWeight: '700' }]}>{task.status}</Text>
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
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  label: {
    fontWeight: '700',
    marginTop: 14,
    color: '#334155',
  },
  value: {
    fontSize: 16,
    color: '#0f172a',
    marginTop: 4,
    lineHeight: 22,
  },
  message: {
    color: '#64748b',
  },
});
