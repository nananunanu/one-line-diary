import { Text, View, TextInput, Pressable, ScrollView,} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const getTodayKey = () => {
  //return "2026-10-10";
  return new Date().toISOString().slice(0, 10);
};

type DiaryItem = {
  date: string; // YYYY-MM-DD
  text: string;
};

export default function Index() {
  const [todayDiary, setTodayDiary] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [allDiaries, setAllDiaries] = useState<DiaryItem[]>([]);

  const loadAllDiaries = async () => {
    const keys = await AsyncStorage.getAllKeys();
    const entries = await AsyncStorage.multiGet(keys);

    const diaries: DiaryItem[] = entries
      .filter(([_, value]) => value !== null)
      .map(([key, value]) => ({
        date: key,
        text: value as string,
      }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    setAllDiaries(diaries);
  };

  useEffect(() => {
    const init = async () => {
      const key = getTodayKey();
      const data = await AsyncStorage.getItem(key);
      setTodayDiary(data);
      await loadAllDiaries();
    };

    init();
  }, []);

  useEffect(() => {
  let lastDate = getTodayKey();

  const interval = setInterval(async () => {
    const currentDate = getTodayKey();

    if (currentDate !== lastDate) {
      lastDate = currentDate;

      const data = await AsyncStorage.getItem(currentDate);
      setTodayDiary(data);
      setInput('');
      setIsEditing(false);
      await loadAllDiaries();
    }
  }, 60 * 1000); // 1분마다 체크

    return () => clearInterval(interval);
  }, []);

  const saveDiary = async () => {
    if (!input.trim()) return;

    const key = getTodayKey();
    await AsyncStorage.setItem(key, input);
    setTodayDiary(input);
    setInput('');
    setIsEditing(false);
    await loadAllDiaries();
  };

  const startEdit = () => {
    if (!todayDiary) return;
    setInput(todayDiary);
    setIsEditing(true);
  };

  const deleteDiary = async () => {
    const key = getTodayKey();
    await AsyncStorage.removeItem(key);
    setTodayDiary(null);
    setInput('');
    setIsEditing(false);
    await loadAllDiaries();
  };

  const cardStyle = {
  backgroundColor: '#fff',
  borderRadius: 16,
  padding: 16,
  marginBottom: 16,
  shadowColor: '#000',
  shadowOpacity: 0.05,
  shadowRadius: 10,
  elevation: 3, // Android/web 대응
};

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f5f5f5' }}
      contentContainerStyle={{ padding: 20 }}
    >   
      {todayDiary && !isEditing ? (
        <View style={cardStyle}>
          <Text style={{ fontSize: 18, marginBottom: 16 }}>
            오늘의 일기
          </Text>
          <Text style={{ marginBottom: 16 }}>{todayDiary}</Text>

          <Pressable
            onPress={startEdit}
            style={{
              backgroundColor: '#555',
              padding: 12,
              borderRadius: 8,
              marginBottom: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff' }}>수정</Text>
          </Pressable>

          <Pressable
            onPress={deleteDiary}
            style={{
              backgroundColor: '#c00',
              padding: 12,
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff' }}>삭제</Text>
          </Pressable>
        </View>
      ) : (
        <View style={cardStyle}>
          <TextInput
            value={input}
            onChangeText={(text) => {
              if (text.length <= 50) setInput(text);
            }}
            placeholder="오늘을 한 줄로 남겨보세요"
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              padding: 12,
              borderRadius: 8,
              marginBottom: 12,
            }}
          />

          <Text style={{ marginBottom: 12 }}>
            {input.length} / 50
          </Text>

          <Pressable
            onPress={saveDiary}
            style={{
              backgroundColor: '#000',
              padding: 12,
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff' }}>
              {isEditing ? '수정 저장' : '저장'}
            </Text>
          </Pressable>
        </View>
      )}

      {/* 과거 일기 리스트 */}
      <View style={{ marginTop: 32 }}>
        <Text style={{ fontSize: 18, marginBottom: 12 }}>
          지난 기록
        </Text>

        {allDiaries.map((item) => (
          <View key={item.date} style={cardStyle}>
            <Text style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
              {item.date}
            </Text>
            <Text style={{ fontSize: 16 }}>
              {item.text}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}