import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  ScrollView,
  SafeAreaView,
  StatusBar,
  Switch
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const API_BASE_URL = 'http://hackathon.tecnologia.ws/api';

const EditItemScreen = ({ route, navigation }) => {
  const { itemId } = route.params;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('LOST');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, []);

  const fetchItemDetails = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/items/${itemId}`);
      if (!response.ok) throw new Error('Erro ao buscar detalhes do item.');
      const data = await response.json();
      setName(data.name);
      setDescription(data.description || '');
      setStatus(data.status);
    } catch (error) {
      Alert.alert('Erro', `Não foi possível carregar os dados do item: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!name.trim()) {
      Alert.alert('Campo obrigatório', 'O nome do item não pode ser vazio.');
      return;
    }

    setSubmitting(true);
    
    const body = JSON.stringify({ 
      name: name.trim(), 
      description: description.trim(), 
      status 
    });

    try {
      const response = await fetch(`${API_BASE_URL}/items/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: body,
      });

      if (!response.ok) throw new Error('Erro ao atualizar o item. Código: ' + response.status);

      Alert.alert('Sucesso', 'Item atualizado com sucesso!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', `Falha ao atualizar o item: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF7F00" />
        <Text style={styles.loadingText}>Carregando dados do item...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color="#FF7F00" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Item</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Nome do Item */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Nome do Item *</Text>
          <View style={styles.inputWrapper}>
            <Icon name="title" size={20} color="#888" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Digite o nome do item"
              placeholderTextColor="#888"
              value={name}
              onChangeText={setName}
            />
          </View>
        </View>

        {/* Descrição */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Descrição</Text>
          <View style={styles.textAreaWrapper}>
            <Icon name="description" size={20} color="#888" style={styles.textAreaIcon} />
            <TextInput
              style={styles.textArea}
              placeholder="Descreva o item (opcional)"
              placeholderTextColor="#888"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Status */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Status do Item</Text>
          <View style={styles.statusContainer}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                status === 'LOST' ? styles.statusButtonActive : styles.statusButtonInactive
              ]}
              onPress={() => setStatus('LOST')}
            >
              <Icon 
                name="error-outline" 
                size={20} 
                color={status === 'LOST' ? '#FFF' : '#FF3B30'} 
              />
              <Text style={[
                styles.statusButtonText,
                status === 'LOST' ? styles.statusButtonTextActive : styles.statusButtonTextInactive
              ]}>
                PERDIDO
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusButton,
                status === 'FOUND' ? styles.statusButtonActive : styles.statusButtonInactive
              ]}
              onPress={() => setStatus('FOUND')}
            >
              <Icon 
                name="check-circle-outline" 
                size={20} 
                color={status === 'FOUND' ? '#FFF' : '#34C759'} 
              />
              <Text style={[
                styles.statusButtonText,
                status === 'FOUND' ? styles.statusButtonTextActive : styles.statusButtonTextInactive
              ]}>
                ACHADO
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Botão de Atualizar */}
        <TouchableOpacity
          style={[styles.updateButton, submitting && styles.updateButtonDisabled]}
          onPress={handleUpdate}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Icon name="save" size={20} color="#000" />
              <Text style={styles.updateButtonText}>ATUALIZAR ITEM</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF7F00',
  },
  headerRight: {
    width: 34,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  inputContainer: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#FFF',
    fontSize: 16,
  },
  textAreaWrapper: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    paddingHorizontal: 15,
    paddingTop: 15,
    minHeight: 120,
  },
  textAreaIcon: {
    marginRight: 10,
    marginTop: 4,
  },
  textArea: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginHorizontal: 5,
    borderWidth: 2,
  },
  statusButtonActive: {
    backgroundColor: '#FF7F00',
    borderColor: '#FF7F00',
  },
  statusButtonInactive: {
    backgroundColor: 'transparent',
    borderColor: '#333',
  },
  statusButtonText: {
    marginLeft: 8,
    fontWeight: 'bold',
    fontSize: 14,
  },
  statusButtonTextActive: {
    color: '#000',
  },
  statusButtonTextInactive: {
    color: '#888',
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF7F00',
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
  },
  updateButtonDisabled: {
    opacity: 0.7,
  },
  updateButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#888',
    marginTop: 10,
  },
});

export default EditItemScreen;