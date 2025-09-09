import React, { useState } from 'react';
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Image, 
    Alert, 
    ActivityIndicator, 
    ScrollView,
    SafeAreaView,
    StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// URL base da sua API
const API_BASE_URL = 'http://hackathon.tecnologia.ws/api';

const AddItemScreen = () => {
    const navigation = useNavigation();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('LOST');
    const [photoUri, setPhotoUri] = useState(null);
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setPhotoUri(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
            Alert.alert("Permissão necessária", "É preciso permitir o acesso à câmera.");
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setPhotoUri(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        if (!name.trim()) {
            Alert.alert('Campo obrigatório', 'O nome do item é obrigatório.');
            return;
        }

        if (!photoUri) {
            Alert.alert('Foto obrigatória', 'É necessário adicionar uma foto do item.');
            return;
        }

        setLoading(true);

        try {
            // Converte a imagem para uma string Base64
            const photoBase64 = await FileSystem.readAsStringAsync(photoUri, {
                encoding: FileSystem.EncodingType.Base64,
            });

            // Cria o corpo da requisição em formato JSON
            const requestBody = JSON.stringify({
                name: name.trim(),
                description: description.trim(),
                status: status,
                photo: `data:image/jpeg;base64,${photoBase64}`, 
            });

            // Envia a requisição com o cabeçalho 'Content-Type: application/json'
            const response = await fetch(`${API_BASE_URL}/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: requestBody,
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Erro ao enviar o item. Código: ${response.status} - ${errorText}`);
            }

            Alert.alert('Sucesso', 'Item adicionado com sucesso!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
            
        } catch (error) {
            Alert.alert('Erro', `Falha ao adicionar o item: ${error.message}`);
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const removePhoto = () => {
        setPhotoUri(null);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />
            
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <Icon name="arrow-back" size={24} color="#FF7F00" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Novo Item</Text>
                <View style={styles.headerRight} />
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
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

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Foto do Item *</Text>
                    
                    {photoUri ? (
                        <View style={styles.imagePreviewContainer}>
                            <Image source={{ uri: photoUri }} style={styles.imagePreview} />
                            <TouchableOpacity 
                                style={styles.removePhotoButton}
                                onPress={removePhoto}
                            >
                                <Icon name="close" size={20} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.photoButtonsContainer}>
                            <TouchableOpacity 
                                style={styles.photoButton}
                                onPress={pickImage}
                            >
                                <Icon name="photo-library" size={24} color="#FF7F00" />
                                <Text style={styles.photoButtonText}>Galeria</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={styles.photoButton}
                                onPress={takePhoto}
                            >
                                <Icon name="camera-alt" size={24} color="#FF7F00" />
                                <Text style={styles.photoButtonText}>Câmera</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, (loading || !name.trim() || !photoUri) && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading || !name.trim() || !photoUri}
                >
                    {loading ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <Icon name="add-circle" size={20} color="#000" />
                            <Text style={styles.submitButtonText}>ADICIONAR ITEM</Text>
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
    photoButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    photoButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1a1a1a',
        padding: 20,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        marginHorizontal: 5,
    },
    photoButtonText: {
        color: '#FF7F00',
        fontWeight: '600',
        marginTop: 8,
    },
    imagePreviewContainer: {
        position: 'relative',
        alignItems: 'center',
    },
    imagePreview: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        backgroundColor: '#1a1a1a',
    },
    removePhotoButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 15,
        padding: 5,
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FF7F00',
        padding: 18,
        borderRadius: 12,
        marginTop: 20,
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    submitButtonText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 10,
    },
});

export default AddItemScreen;