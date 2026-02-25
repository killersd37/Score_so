import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store';
import { authApi, setStoredToken } from '../api';

const LoginScreen = ({ navigation }: any) => {
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();

    const handleLogin = async () => {
        if (!phone || !password) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            const result = await authApi.login(phone, password);
            
            if (result.error) {
                Alert.alert('Erreur de connexion', result.error);
            } else if (result.data) {
                setStoredToken(result.data.access_token);
                dispatch(setCredentials({
                    token: result.data.access_token,
                    user: { id: result.data.user.id, phoneNumber: result.data.user.phoneNumber, fullName: result.data.user.fullName }
                }));
                navigation.navigate('Dashboard');
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de se connecter au serveur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.logo}>Score'So</Text>
            <Text style={styles.subtitle}>Inclusion Financière pour tous</Text>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Numéro de téléphone (+225...)"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Mot de passe"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />
            </View>

            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleLogin}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Connexion...' : 'Se connecter'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.link}
                onPress={() => navigation.navigate('Register')}
            >
                <Text style={styles.linkText}>Pas de compte ? S'inscrire</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: 'white' },
    logo: { fontSize: 42, fontWeight: 'bold', color: '#2E7D32', textAlign: 'center' },
    subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 40 },
    inputContainer: { marginBottom: 20 },
    input: { borderBottomWidth: 1, borderBottomColor: '#ddd', padding: 10, marginBottom: 15, fontSize: 16 },
    button: { backgroundColor: '#2E7D32', padding: 18, borderRadius: 12, alignItems: 'center' },
    buttonDisabled: { backgroundColor: '#999' },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    link: { marginTop: 20, alignItems: 'center' },
    linkText: { color: '#2E7D32' }
});

export default LoginScreen;
