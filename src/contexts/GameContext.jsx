import React, { createContext, useContext, useState, useEffect } from 'react';
import { themes } from '../utils/themeConfig';

const GameContext = createContext();

export const useGame = () => {
    return useContext(GameContext);
};

export const GameProvider = ({ children }) => {
    // User session
    const [currentUser, setCurrentUser] = useState(null);

    // Data Store
    const [campaigns, setCampaigns] = useState([]);
    const [activeCampaignId, setActiveCampaignId] = useState(null); // The campaign currently displayed on Frontend

    // Customers with multi-campaign entitlements
    // Structure: { id, orderNumber, entitlements: { [campaignId]: remainingDraws } }
    const [customers, setCustomers] = useState([]);

    // Internal Logs
    const [logs, setLogs] = useState([]);

    // Theme Config
    const [activeThemeId, setActiveThemeId] = useState(null);

    // Load data from local storage on mount
    useEffect(() => {
        // Helper for safe parsing
        const safeParse = (key, fallback) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : fallback;
            } catch (e) {
                console.error(`Error parsing ${key} from localStorage`, e);
                return fallback;
            }
        };

        // Load User
        const savedUser = safeParse('currentUser', null);
        if (savedUser) setCurrentUser(savedUser);

        // Load Campaigns
        const savedCampaigns = safeParse('campaigns', null);
        if (savedCampaigns) {
            setCampaigns(savedCampaigns);
            // Default active to the first one if not set
            if (savedCampaigns.length > 0) {
                const savedActiveId = localStorage.getItem('activeCampaignId');
                setActiveCampaignId(savedActiveId || savedCampaigns[0].id);
            }
        } else {
            // Init default campaign
            const defaultCampaign = {
                id: 'campaign-001',
                name: '新春大抽獎',
                sheetUrl: '',
                prizes: [
                    { id: 'p1', name: 'A賞 - PS5 Pro', quantity: 1, probability: 0.1 },
                    { id: 'p2', name: 'B賞 - Switch 2', quantity: 5, probability: 0.2 },
                    { id: 'p3', name: 'C賞 - 7-11 禮券 100元', quantity: 100, probability: 0.5 },
                    { id: 'p4', name: '參加賞 - 銘謝惠顧', quantity: 9999, probability: 0.2 },
                ]
            };
            setCampaigns([defaultCampaign]);
            setActiveCampaignId(defaultCampaign.id);
            localStorage.setItem('campaigns', JSON.stringify([defaultCampaign]));
            localStorage.setItem('activeCampaignId', defaultCampaign.id);
        }

        // Load Customers
        const savedCustomers = safeParse('customers', null);
        if (savedCustomers) {
            setCustomers(savedCustomers);
        } else {
            // Init with default customers
            const defaultCampaignId = 'campaign-001';
            const defaults = [
                { id: 'C001', orderNumber: 'ORD-001', entitlements: { [defaultCampaignId]: 1 } },
                { id: 'ADMIN', orderNumber: 'ADMIN', entitlements: { [defaultCampaignId]: 999 } }
            ];
            setCustomers(defaults);
            localStorage.setItem('customers', JSON.stringify(defaults));
        }

        // Load Logs
        const savedLogs = safeParse('drawLogs', []);
        setLogs(savedLogs);

        // Load Theme
        const savedThemeId = localStorage.getItem('themeId');
        if (savedThemeId && themes[savedThemeId]) {
            setActiveThemeId(savedThemeId);
        } else {
            // Auto detect
            setActiveThemeId(themes.minimalist.id);
        }
    }, []);

    // Apply Theme Effect
    useEffect(() => {
        if (!activeThemeId) return;
        const theme = themes[activeThemeId] || themes.minimalist;
        const root = document.documentElement;

        // Apply Colors
        root.style.setProperty('--color-primary', theme.colors.primary);
        root.style.setProperty('--color-secondary', theme.colors.secondary);
        root.style.setProperty('--color-accent', theme.colors.accent);
        root.style.setProperty('--color-highlight', theme.colors.highlight);
        root.style.setProperty('--color-text', theme.colors.text);
        root.style.setProperty('--color-background', theme.colors.background);
        root.style.setProperty('--color-error', theme.colors.error);

        // Apply decoration or pattern if we want to use them as vars, 
        // though complex styles might need to be accessed via context in components.
        // Let's set a global background pattern variable
        if (theme.pattern) {
            root.style.setProperty('--bg-pattern', theme.pattern);
        }
    }, [activeThemeId]);

    // --- Actions ---

    const saveCampaigns = (newCampaigns) => {
        setCampaigns(newCampaigns);
        localStorage.setItem('campaigns', JSON.stringify(newCampaigns));
    };

    const updateActiveCampaignId = (id) => {
        setActiveCampaignId(id);
        localStorage.setItem('activeCampaignId', id);
    };

    const saveCustomers = (newCustomers) => {
        setCustomers(newCustomers);
        localStorage.setItem('customers', JSON.stringify(newCustomers));
    };

    const login = (id, orderNum) => {
        const customer = customers.find(c => c.id === id && c.orderNumber === orderNum);

        if (customer) {
            localStorage.setItem('currentUser', JSON.stringify(customer));
            setCurrentUser(customer);
            return true;
        } else {
            alert('找不到此客戶資料，請確認編號與訂單號');
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('currentUser');
        setCurrentUser(null);
    };

    const deductDraw = (campaignId) => {
        // If no campaignId provided, use active one
        const targetId = campaignId || activeCampaignId;

        if (currentUser && currentUser.entitlements && currentUser.entitlements[targetId] > 0) {
            // Update in memory
            const newEntitlements = { ...currentUser.entitlements };
            newEntitlements[targetId] = newEntitlements[targetId] - 1;

            const updatedUser = { ...currentUser, entitlements: newEntitlements };
            setCurrentUser(updatedUser);
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));

            // Update in DB
            const updatedCustomers = customers.map(c =>
                (c.id === currentUser.id && c.orderNumber === currentUser.orderNumber)
                    ? updatedUser
                    : c
            );
            saveCustomers(updatedCustomers);
            return true;
        }
        return false;
    };

    const recordWin = (campaignId, prizeId) => {
        const targetId = campaignId || activeCampaignId;
        const campaignIndex = campaigns.findIndex(c => c.id === targetId);

        if (campaignIndex >= 0) {
            const updatedCampaigns = [...campaigns];
            const campaign = { ...updatedCampaigns[campaignIndex] };

            const prizeIndex = campaign.prizes.findIndex(p => p.id === prizeId);
            if (prizeIndex >= 0) {
                const prize = { ...campaign.prizes[prizeIndex] };
                prize.wonCount = (prize.wonCount || 0) + 1;

                // Update prize in campaign
                const updatedPrizes = [...campaign.prizes];
                updatedPrizes[prizeIndex] = prize;
                campaign.prizes = updatedPrizes;

                updatedCampaigns[campaignIndex] = campaign;
                saveCampaigns(updatedCampaigns);
                return true;
            }
        }
        return false;
    };

    const getRemainingDraws = (campaignId) => {
        if (!currentUser || !currentUser.entitlements) return 0;
        const targetId = campaignId || activeCampaignId;
        return currentUser.entitlements[targetId] || 0;
    };

    const addLog = (logData) => {
        const newLog = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            ...logData
        };

        setLogs(prevLogs => {
            const updatedLogs = [newLog, ...prevLogs];
            try {
                localStorage.setItem('drawLogs', JSON.stringify(updatedLogs));
            } catch (e) {
                console.error('Failed to save logs to localStorage', e);
            }
            return updatedLogs;
        });
    };

    const setTheme = (themeId) => {
        if (themes[themeId]) {
            setActiveThemeId(themeId);
            localStorage.setItem('themeId', themeId);
        }
    };

    const value = {
        currentUser,
        campaigns,
        activeCampaignId,
        activeCampaign: campaigns.find(c => c.id === activeCampaignId) || null, // Convenient accessor
        customers,

        saveCampaigns,
        updateActiveCampaignId,
        saveCustomers,

        login,
        logout,
        deductDraw,
        getRemainingDraws,
        recordWin,
        logs,
        addLog,
        activeThemeId,
        currentTheme: themes[activeThemeId] || themes.minimalist,
        themes,
        setTheme
    };

    return (
        <GameContext.Provider value={value}>
            {children}
        </GameContext.Provider>
    );
};
