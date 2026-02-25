import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { authApi, setStoredToken } from '../api';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store';

const RegisterScreen = ({ navigation }: any) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [fullName, setFullName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();

    const handleRegister = async () => {
        if (!phoneNumber || !fullName || !password || !confirmPassword) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);
        try {
            const result = await authApi.register(phoneNumber, fullName, '');
            
            if (result.error) {
                Alert.alert('Erreur d\'inscription', result.error);
            } else if (result.data) {
                setStoredToken(result.data.access_token);
                dispatch(setCredentials({
                    token: result.data.access_token,
                    user: { id: result.data.user.id, phoneNumber: result.data.user.phoneNumber, fullName }
                }));
                Alert.alert('Succès', 'Compte créé avec succès !', [
                    { text: 'OK', onPress: () => navigation.navigate('Dashboard') }
                ]);
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de créer le compte');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.logo}>Score'So</Text>
                <Text style={styles.subtitle}>Créer un compte</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Nom complet</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Jean Kouassi"
                        value={fullName}
                        onChangeText={setFullName}
                        autoCapitalize="words"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Numéro de téléphone</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="+22507000000"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="••••••"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Confirmer le mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="••••••"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                    />
                </View>

                <TouchableOpacity 
                    style={[styles.button, loading && styles.buttonDisabled]} 
                    onPress={handleRegister}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Création...' : 'Créer mon compte'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.loginLink}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.loginText}>
                        Déjà inscrit ? Se connecter
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'white' },
    header: { padding: 30, alignItems: 'center', backgroundColor: '#2E7D32' },
    logo: { fontSize: 36, fontWeight: 'bold', color: 'white' },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 10 },
    form: { padding: 20 },
    inputContainer: { marginBottom: 15 },
    label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 5 },
    input: { 
        borderWidth: 1, 
        borderColor: '#ddd', 
        borderRadius: 8, 
        padding: 12, 
        fontSize: 16,
        backgroundColor: '#f9f9f9'
    },
    button: { 
        backgroundColor: '#2E7D32', 
        padding: 16, 
        borderRadius: 12, 
        alignItems: 'center', 
        marginTop: 20 
    },
    buttonDisabled: { backgroundColor: '#999' },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    loginLink: { marginTop: 20, alignItems: 'center' },
    loginText: { color: '#2E7D32', fontSize: 16 }
});

export default RegisterScreen;