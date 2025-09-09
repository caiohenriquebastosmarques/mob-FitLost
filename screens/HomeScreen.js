import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity, 
  TextInput, 
  Modal, 
  SafeAreaView,
  StatusBar,
  ScrollView
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const API_BASE_URL = 'http://hackathon.tecnologia.ws/api';

const HomeScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useFocusEffect(
    React.useCallback(() => {
      fetchItems();
    }, [])
  );

  useEffect(() => {
    let filtered = items.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    
    if (activeFilter !== 'ALL') {
      filtered = filtered.filter(item => item.status === activeFilter);
    }
    
    setFilteredItems(filtered);
  }, [searchQuery, items, activeFilter]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/items`);
      if (!response.ok) throw new Error('Erro ao carregar os dados.');
      const data = await response.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleItemPress = (item) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => handleItemPress(item)} style={styles.itemContainer}>
      {item.photo ? (
        <Image source={{ uri: `data:image/jpeg;base64,${item.photo}` }} style={styles.itemImage} />
      ) : (
        <View style={styles.itemImagePlaceholder}>
          <Icon name={item.status === 'LOST' ? 'lost-and-found' : 'find-in-page'} size={30} color="#888" />
        </View>
      )}
      
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description || 'Sem descrição disponível'}
        </Text>
        
        <View style={[
          styles.statusBadge, 
          item.status === 'LOST' ? styles.statusLost : styles.statusFound
        ]}>
          <Icon 
            name={item.status === 'LOST' ? 'error-outline' : 'check-circle-outline'} 
            size={14} 
            color="#FFF" 
            style={styles.statusIcon}
          />
          <Text style={styles.statusText}>
            {item.status === 'LOST' ? 'PERDIDO' : 'ACHADO'}
          </Text>
        </View>
      </View>
      
      <Icon name="chevron-right" size={24} color="#FF7F00" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF7F00" />
        <Text style={styles.loadingText}>Carregando itens...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Icon name="error-outline" size={50} color="#FF7F00" />
        <Text style={styles.errorText}>Erro ao carregar</Text>
        <Text style={styles.errorSubText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchItems}>
          <Text style={styles.retryButtonText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Achados & Perdidos</Text>
          <Text style={styles.headerSubtitle}>Encontre o que procura</Text>
        </View>
        <TouchableOpacity onPress={fetchItems} style={styles.refreshButton}>
          <Icon name="refresh" size={24} color="#FF7F00" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchBar}
          placeholder="Buscar itens por nome ou descrição..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="close" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      
      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredItems.length} {filteredItems.length === 1 ? 'item encontrado' : 'itens encontrados'}
        </Text>
      </View>

      {/* Items List */}
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <Icon name="inbox" size={60} color="#666" />
            <Text style={styles.emptyListText}>Nenhum item encontrado</Text>
            <Text style={styles.emptyListSubText}>
              {searchQuery ? 'Tente ajustar sua busca' : 'Quando houver itens, eles aparecerão aqui'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Item Detail Modal */}
      {selectedItem && (
        <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(!modalVisible)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Icon name="close" size={24} color="#000" />
              </TouchableOpacity>
              
              <Text style={styles.modalTitle}>{selectedItem.name}</Text>
              
              {selectedItem.photo ? (
                <Image 
                  source={{ uri: `data:image/jpeg;base64,${selectedItem.photo}` }} 
                  style={styles.modalImage} 
                />
              ) : (
                <View style={styles.modalImagePlaceholder}>
                  <Icon name="image-not-supported" size={40} color="#888" />
                </View>
              )}
              
              <View style={[
                styles.modalStatusBadge, 
                selectedItem.status === 'LOST' ? styles.statusLost : styles.statusFound
              ]}>
                <Icon 
                  name={selectedItem.status === 'LOST' ? 'error-outline' : 'check-circle-outline'} 
                  size={16} 
                  color="#FFF" 
                />
                <Text style={styles.modalStatusText}>
                  {selectedItem.status === 'LOST' ? 'ITEM PERDIDO' : 'ITEM ACHADO'}
                </Text>
              </View>
              
              <Text style={styles.modalSectionTitle}>Descrição</Text>
              <Text style={styles.modalDescription}>
                {selectedItem.description || 'Nenhuma descrição fornecida.'}
              </Text>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.navigate('EditItem', { itemId: selectedItem.id });
                  }}
                >
                  <Icon name="edit" size={20} color="#FFF" />
                  <Text style={styles.editButtonText}>Editar Item</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.closeModalButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeModalButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF7F00',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    marginHorizontal: 20,
    marginVertical: 15,
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchBar: {
    flex: 1,
    height: 50,
    color: '#FFF',
    fontSize: 16,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: '#FF7F00',
  },
  filterText: {
    color: '#888',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#000',
    fontWeight: 'bold',
  },
  resultsContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  resultsText: {
    color: '#888',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  itemImage: { 
    width: 60, 
    height: 60, 
    borderRadius: 10, 
    marginRight: 15,
    backgroundColor: '#333',
  },
  itemImagePlaceholder: {
    width: 60, 
    height: 60, 
    borderRadius: 10, 
    marginRight: 15,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDetails: { 
    flex: 1,
    marginRight: 10,
  },
  itemName: { 
    fontSize: 16, 
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  itemDescription: { 
    fontSize: 14, 
    color: '#888',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusLost: {
    backgroundColor: '#FF3B30',
  },
  statusFound: {
    backgroundColor: '#34C759',
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    marginTop: 10,
    color: '#888',
  },
  errorText: {
    color: '#FF7F00',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
  },
  errorSubText: {
    color: '#888',
    textAlign: 'center',
    marginHorizontal: 30,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#FF7F00',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  emptyListContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyListText: {
    fontSize: 18,
    color: '#888',
    marginTop: 15,
    marginBottom: 5,
  },
  emptyListSubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  modalOverlay: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalContent: { 
    width: '90%', 
    backgroundColor: '#1a1a1a', 
    borderRadius: 16, 
    padding: 20, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
    padding: 5,
    backgroundColor: '#333',
    borderRadius: 15,
  },
  modalTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 15, 
    textAlign: 'center',
    color: '#FF7F00',
  },
  modalImage: { 
    width: '100%', 
    height: 200, 
    borderRadius: 12, 
    marginBottom: 15,
    backgroundColor: '#333',
  },
  modalImagePlaceholder: {
    width: '100%', 
    height: 200, 
    borderRadius: 12, 
    marginBottom: 15,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 15,
  },
  modalStatusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 6,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF7F00',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  modalDescription: { 
    fontSize: 16, 
    textAlign: 'left', 
    marginBottom: 20, 
    color: '#CCC',
    alignSelf: 'flex-start',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF7F00',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  editButtonText: {
    color: '#000',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  closeModalButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#555',
  },
  closeModalButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});

export default HomeScreen;