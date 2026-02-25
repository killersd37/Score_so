import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { userApi, scoringApi, setStoredToken } from '../api';
import { setCredentials } from '../store';

const ProfileScreen = ({ navigation }: any) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [latestScore, setLatestScore] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const result = await scoringApi.getLatestScore();
            if (result.data) {
                setLatestScore(result.data);
            }
        } catch (error) {
            console.log('Error loading profile:', error);
        }
    };

    const handleSaveProfile = async () => {
        setLoading(true);
        try {
            const result = await userApi.updateProfile({ fullName });
            if (result.data) {
                dispatch(setCredentials({
                    token: user?.token || '',
                    user: { ...user, fullName }
                }));
                setEditing(false);
                Alert.alert('Succès', 'Profil mis à jour');
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de mettre à jour le profil');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Déconnexion',
            'Êtes-vous sûr de vouloir vous déconnecter ?',
            [
                { text: 'Annuler', style: 'cancel' },
                { 
                    text: 'Déconnexion', 
                    onPress: () => {
                        setStoredToken(null);
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }
                }
            ]
        );
    };

    const getScoreColor = (value: number) => {
        if (value >= 80) return '#4CAF50';
        if (value >= 60) return '#8BC34A';
        if (value >= 40) return '#FFC107';
        return '#F44336';
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.headerName}>{user?.fullName || 'Utilisateur'}</Text>
                <Text style={styles.headerPhone}>{user?.phoneNumber}</Text>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Informations du compte</Text>
                    <TouchableOpacity onPress={() => editing ? handleSaveProfile() : setEditing(true)}>
                        <Text style={styles.editButton}>
                            {editing ? 'Enregistrer' : 'Modifier'}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.infoCard}>
                    {editing ? (
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nom complet</Text>
                            <TextInput
                                style={styles.input}
                                value={fullName}
                                onChangeText={setFullName}
                                placeholder="Votre nom"
                            />
                        </View>
                    ) : (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Nom complet</Text>
                            <Text style={styles.infoValue}>{user?.fullName || 'Non défini'}</Text>
                        </View>
                    )}
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Téléphone</Text>
                        <Text style={styles.infoValue}>{user?.phoneNumber}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Statut</Text>
                        <Text style={[styles.infoValue, { color: '#4CAF50' }]}>
                            Vérifié
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Membre depuis</Text>
                        <Text style={styles.infoValue}>
                            {new Date().toLocaleDateString('fr-FR')}
                        </Text>
                    </View>
                </View>
            </View>

            {latestScore && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Score actuel</Text>
                    <View style={styles.scoreCard}>
                        <View style={[styles.scoreCircle, { borderColor: getScoreColor(latestScore.value) }]}>
                            <Text style={styles.scoreValue}>{latestScore.value}</Text>
                        </View>
                        <View style={styles.scoreDetails}>
                            <Text style={styles.scoreLabel}>
                                Montant éligible
                            </Text>
                            <Text style={styles.scoreAmount}>
                                {latestScore.amountEligible?.toLocaleString()} XOF
                            </Text>
                        </View>
                    </View>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Paramètres</Text>
                <TouchableOpacity 
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('Dashboard')}
                >
                    <Text style={styles.menuText}>Tableau de bord</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('LoanSimulator')}
                >
                    <Text style={styles.menuText}>Simulateur de prêt</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('History')}
                >
                    <Text style={styles.menuText}>Historique des scores</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>Se déconnecter</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { alignItems: 'center', padding: 30, backgroundColor: '#2E7D32' },
    avatarContainer: { marginBottom: 15 },
    avatar: { 
        width: 80, 
        height: 80, 
        borderRadius: 40, 
        backgroundColor: 'white', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    avatarText: { fontSize: 32, fontWeight: 'bold', color: '#2E7D32' },
    headerName: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    headerPhone: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 5 },
    section: { padding: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
    editButton: { color: '#2E7D32', fontWeight: '600' },
    infoCard: { backgroundColor: 'white', borderRadius: 12, padding: 16 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
    infoLabel: { color: '#666', fontSize: 14 },
    infoValue: { fontWeight: '600', color: '#333' },
    inputGroup: { marginBottom: 10 },
    label: { fontSize: 14, color: '#666', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 16 },
    scoreCard: { 
        backgroundColor: 'white', 
        borderRadius: 12, 
        padding: 20, 
        flexDirection: 'row', 
        alignItems: 'center' 
    },
    scoreCircle: { 
        width: 80, 
        height: 80, 
        borderRadius: 40, 
        borderWidth: 4, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    scoreValue: { fontSize: 28, fontWeight: 'bold', color: '#2E7D32' },
    scoreDetails: { marginLeft: 20 },
    scoreLabel: { fontSize: 14, color: '#666' },
    scoreAmount: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 5 },
    menuItem: { 
        backgroundColor: 'white', 
        padding: 16, 
        borderRadius: 8, 
        marginBottom: 8 
    },
    menuText: { fontSize: 16, color: '#333' },
    logoutButton: { 
        backgroundColor: '#F44336', 
        margin: 16, 
        padding: 16, 
        borderRadius: 8, 
        alignItems: 'center' 
    },
    logoutText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});

export default ProfileScreen;