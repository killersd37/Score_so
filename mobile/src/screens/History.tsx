import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { scoringApi } from '../api';

const HistoryScreen = () => {
    const [loading, setLoading] = useState(false);
    const [scoreHistory, setScoreHistory] = useState<any[]>([]);
    const { user } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        setLoading(true);
        try {
            const result = await scoringApi.getScoreHistory();
            if (result.data) {
                setScoreHistory(result.data);
            }
        } catch (error) {
            console.log('Error loading history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (value: number) => {
        if (value >= 80) return '#4CAF50';
        if (value >= 60) return '#8BC34A';
        if (value >= 40) return '#FFC107';
        if (value >= 20) return '#FF9800';
        return '#F44336';
    };

    const getScoreLabel = (value: number) => {
        if (value >= 80) return 'Excellent';
        if (value >= 60) return 'Bon';
        if (value >= 40) return 'Moyen';
        if (value >= 20) return 'Faible';
        return 'Très faible';
    };

    return (
        <ScrollView 
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={loading} onRefresh={loadHistory} />
            }
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Historique des scores</Text>
                <Text style={styles.headerSubtitle}>{user?.fullName}</Text>
            </View>

            <View style={styles.content}>
                {scoreHistory.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>Aucun historique de score</Text>
                        <Text style={styles.emptySubtext}>
                            Calculez votre score pour voir l'historique
                        </Text>
                    </View>
                ) : (
                    scoreHistory.map((score, index) => (
                        <View key={score.id || index} style={styles.scoreCard}>
                            <View style={styles.scoreHeader}>
                                <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(score.value) }]}>
                                    <Text style={styles.scoreValue}>{score.value}</Text>
                                </View>
                                <View style={styles.scoreInfo}>
                                    <Text style={styles.scoreLabel}>{getScoreLabel(score.value)}</Text>
                                    <Text style={styles.scoreDate}>
                                        {new Date(score.createdAt).toLocaleDateString('fr-FR')}
                                    </Text>
                                </View>
                                <View style={styles.eligibility}>
                                    <Text style={styles.eligibleLabel}>Éligible</Text>
                                    <Text style={styles.eligibleAmount}>
                                        {score.amountEligible?.toLocaleString()} XOF
                                    </Text>
                                </View>
                            </View>
                            
                            {score.features && (
                                <View style={styles.features}>
                                    <Text style={styles.featuresTitle}>Détails</Text>
                                    <View style={styles.featureRow}>
                                        <Text style={styles.featureLabel}>Régularité</Text>
                                        <Text style={styles.featureValue}>
                                            {score.regularityScore ? (score.regularityScore * 100).toFixed(0) : 0}%
                                        </Text>
                                    </View>
                                    <View style={styles.featureRow}>
                                        <Text style={styles.featureLabel}>Ancienneté</Text>
                                        <Text style={styles.featureValue}>
                                            {score.seniorityScore ? (score.seniorityScore * 100).toFixed(0) : 0}%
                                        </Text>
                                    </View>
                                    <View style={styles.featureRow}>
                                        <Text style={styles.featureLabel}>Diversification</Text>
                                        <Text style={styles.featureValue}>
                                            {score.diversificationScore ? (score.diversificationScore * 100).toFixed(0) : 0}%
                                        </Text>
                                    </View>
                                    <View style={styles.featureRow}>
                                        <Text style={styles.featureLabel}>Montant</Text>
                                        <Text style={styles.featureValue}>
                                            {score.amountScore ? (score.amountScore * 100).toFixed(0) : 0}%
                                        </Text>
                                    </View>
                                    <View style={styles.featureRow}>
                                        <Text style={styles.featureLabel}>Réseau</Text>
                                        <Text style={styles.featureValue}>
                                            {score.networkScore ? (score.networkScore * 100).toFixed(0) : 0}%
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { padding: 20, backgroundColor: '#2E7D32' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 5 },
    content: { padding: 16 },
    emptyState: { alignItems: 'center', padding: 40 },
    emptyText: { fontSize: 18, color: '#666', fontWeight: '600' },
    emptySubtext: { fontSize: 14, color: '#999', marginTop: 10, textAlign: 'center' },
    scoreCard: { 
        backgroundColor: 'white', 
        borderRadius: 12, 
        padding: 16, 
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    scoreHeader: { flexDirection: 'row', alignItems: 'center' },
    scoreBadge: { 
        width: 60, 
        height: 60, 
        borderRadius: 30, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    scoreValue: { color: 'white', fontSize: 22, fontWeight: 'bold' },
    scoreInfo: { flex: 1, marginLeft: 15 },
    scoreLabel: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    scoreDate: { fontSize: 12, color: '#999', marginTop: 3 },
    eligibility: { alignItems: 'flex-end' },
    eligibleLabel: { fontSize: 12, color: '#999' },
    eligibleAmount: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' },
    features: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
    featuresTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 10 },
    featureRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
    featureLabel: { fontSize: 13, color: '#666' },
    featureValue: { fontSize: 13, fontWeight: '600', color: '#333' },
});

export default HistoryScreen;