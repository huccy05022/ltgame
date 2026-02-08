import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Input from '../components/Input';
import { useGame } from '../contexts/GameContext';

const Admin = () => {
    const {
        campaigns,
        saveCampaigns,
        activeCampaignId,
        updateActiveCampaignId,
        customers,
        saveCustomers,
        logs,
        currentTheme,
        themes,
        setTheme,
        activeThemeId
    } = useGame();

    const [activeTab, setActiveTab] = useState('campaigns'); // campaigns, prizes, customers

    // Selection State
    const [selectedCampaignId, setSelectedCampaignId] = useState(activeCampaignId);

    // Forms
    const [newCampaignName, setNewCampaignName] = useState('');
    const [newPrize, setNewPrize] = useState({ name: '', quantity: 1, probability: 0 });
    const [newCustomer, setNewCustomer] = useState({ id: '', orderNumber: '', drawCount: 1 });

    // Update local selected on mount or change
    useEffect(() => {
        if (activeCampaignId && !selectedCampaignId) {
            setSelectedCampaignId(activeCampaignId);
        }
    }, [activeCampaignId]);

    const getSelectedCampaign = () => {
        return campaigns.find(c => c.id === selectedCampaignId) || {};
    };

    // --- Campaign Logic ---
    const handleAddCampaign = () => {
        if (!newCampaignName.trim()) return;
        const newId = `campaign-${Date.now()}`;
        const newCampaign = {
            id: newId,
            name: newCampaignName,
            sheetUrl: '',
            prizes: []
        };

        const updatedList = [...campaigns, newCampaign];
        saveCampaigns(updatedList);
        setNewCampaignName('');
        setSelectedCampaignId(newId); // Switch to new

        // Set as active if it's the first one
        if (campaigns.length === 0) updateActiveCampaignId(newId);
    };

    const handleUpdateCurrentCampaign = (updates) => {
        const updatedList = campaigns.map(c =>
            c.id === selectedCampaignId ? { ...c, ...updates } : c
        );
        saveCampaigns(updatedList);
    };

    const handleDeleteCampaign = (id) => {
        if (confirm('確定要刪除此活動嗎？這將會刪除其所有設定與獎項。')) {
            const updatedList = campaigns.filter(c => c.id !== id);
            saveCampaigns(updatedList);
            if (id === activeCampaignId && updatedList.length > 0) {
                updateActiveCampaignId(updatedList[0].id);
            }
            if (id === selectedCampaignId && updatedList.length > 0) {
                setSelectedCampaignId(updatedList[0].id);
            }
        }
    };

    // --- Prize Logic ---
    const handleAddPrize = () => {
        if (!newPrize.name) return;
        const current = getSelectedCampaign();
        if (!current.id) return alert('請先選擇一個活動');

        const currentPrizes = current.prizes || [];
        if (currentPrizes.length >= 10) {
            return alert('最多只能設定 10 個獎項');
        }

        const prize = { ...newPrize, id: `p-${Date.now()}` };
        const updatedPrizes = [...currentPrizes, prize];

        handleUpdateCurrentCampaign({ prizes: updatedPrizes });
        setNewPrize({ name: '', quantity: 1, probability: 0 });
    };

    const handleRemovePrize = (prizeId) => {
        if (!confirm('確定要刪除這個獎項嗎？')) return;
        const current = getSelectedCampaign();
        const updatedPrizes = current.prizes.filter(p => p.id !== prizeId);
        handleUpdateCurrentCampaign({ prizes: updatedPrizes });
    };

    const handleUpdatePrize = (prizeId, updates) => {
        const current = getSelectedCampaign();
        const updatedPrizes = current.prizes.map(p =>
            p.id === prizeId ? { ...p, ...updates } : p
        );
        handleUpdateCurrentCampaign({ prizes: updatedPrizes });
    };

    // --- Customer Logic ---
    const handleAddCustomer = () => {
        if (!newCustomer.id || !newCustomer.orderNumber) return;
        if (!selectedCampaignId) return alert('請先選擇要給予抽獎次數的活動');

        // Check if customer exists
        const existingIndex = customers.findIndex(c => c.id === newCustomer.id && c.orderNumber === newCustomer.orderNumber);

        let updatedCustomers;
        if (existingIndex >= 0) {
            // Update existing entitlement
            updatedCustomers = [...customers];
            const existingEntitlements = updatedCustomers[existingIndex].entitlements || {};
            updatedCustomers[existingIndex] = {
                ...updatedCustomers[existingIndex],
                entitlements: {
                    ...existingEntitlements,
                    [selectedCampaignId]: (existingEntitlements[selectedCampaignId] || 0) + parseInt(newCustomer.drawCount)
                }
            };
        } else {
            // Create new
            updatedCustomers = [...customers, {
                id: newCustomer.id,
                orderNumber: newCustomer.orderNumber,
                entitlements: { [selectedCampaignId]: parseInt(newCustomer.drawCount) }
            }];
        }

        saveCustomers(updatedCustomers);
        setNewCustomer({ ...newCustomer, id: '', orderNumber: '' }); // Keep draw count comfortable
        alert('已更新客戶抽獎次數');
    };

    const handleRemoveCustomer = (idx) => {
        if (!confirm('確定要刪除這位客戶的資料嗎？')) return;
        const updated = [...customers];
        updated.splice(idx, 1);
        saveCustomers(updated);
    };

    // --- Logs Logic ---
    const [logPage, setLogPage] = useState(1);
    const [logPageSize, setLogPageSize] = useState(50);

    const getPaginatedLogs = () => {
        const startIndex = (logPage - 1) * logPageSize;
        return logs.slice(startIndex, startIndex + logPageSize);
    };

    const totalLogPages = Math.ceil(logs.length / logPageSize) || 1;

    const exportLogsToCSV = () => {
        // BOM for Excel Chinese support
        const BOM = '\uFEFF';
        const headers = ['時間', '客戶編號', '訂單號碼', '活動名稱', '獎項'];
        const rows = logs.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.customerId,
            log.orderNumber,
            log.campaignName,
            log.prizeName
        ]);

        const csvContent = BOM + [
            headers.join(','),
            ...rows.map(r => r.map(c => `"${c}"`).join(',')) // Quote fields
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `lottery_logs_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Layout title="後台管理系統">
            <div className="admin-container">
                <div className="status-bar">
                    <span>當前前台顯示活動：<b>{campaigns.find(c => c.id === activeCampaignId)?.name || '無'}</b></span>
                </div>

                <div className="tabs">
                    <button className={`tab ${activeTab === 'campaigns' ? 'active' : ''}`} onClick={() => setActiveTab('campaigns')}>活動列表</button>
                    <button className={`tab ${activeTab === 'prizes' ? 'active' : ''}`} onClick={() => setActiveTab('prizes')}>獎項設定</button>
                    <button className={`tab ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}>客戶名單</button>
                    <button className={`tab ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setActiveTab('logs')}>抽獎紀錄</button>
                    <button className={`tab ${activeTab === 'themes' ? 'active' : ''}`} onClick={() => setActiveTab('themes')}>介面風格</button>
                </div>

                {/* Campaign Selector Toolbar (Visible on Prize & Customer tabs) */}
                {activeTab !== 'campaigns' && (
                    <div className="toolbar">
                        <label>目前編輯的活動：</label>
                        <select
                            value={selectedCampaignId || ''}
                            onChange={(e) => setSelectedCampaignId(e.target.value)}
                            className="campaign-select"
                        >
                            <option value="" disabled>請選擇活動</option>
                            {campaigns.map(c => (
                                <option key={c.id} value={c.id}>{c.name} {c.id === activeCampaignId ? '(前台使用中)' : ''}</option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="tab-content">
                    {activeTab === 'campaigns' && (
                        <div className="section animate-fade-in">
                            <h3>活動列表管理</h3>
                            <div className="list-group">
                                {campaigns.map(c => (
                                    <div key={c.id} className={`list-item ${c.id === selectedCampaignId ? 'selected' : ''}`}>
                                        <div onClick={() => setSelectedCampaignId(c.id)} className="list-info">
                                            <strong>{c.name}</strong>
                                            {c.id === activeCampaignId && <span className="badge">前台顯示中</span>}
                                        </div>
                                        <div className="actions">
                                            {c.id !== activeCampaignId && (
                                                <button className="btn-sm" onClick={() => updateActiveCampaignId(c.id)}>設為前台</button>
                                            )}
                                            <button className="btn-sm danger" onClick={() => handleDeleteCampaign(c.id)}>刪除</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="add-form">
                                <Input
                                    label="新增活動名稱"
                                    value={newCampaignName}
                                    onChange={(e) => setNewCampaignName(e.target.value)}
                                    placeholder="例如：夏季狂歡祭"
                                />
                                <Button onClick={handleAddCampaign}>建立新活動</Button>
                            </div>


                        </div>
                    )}

                    {activeTab === 'prizes' && (
                        <div className="section animate-fade-in">
                            {selectedCampaignId ? (
                                <>
                                    <h3>{getSelectedCampaign().name} - 獎項列表</h3>

                                    {/* Validation Status */}
                                    {(() => {
                                        const currentPrizes = getSelectedCampaign().prizes || [];
                                        const totalProb = currentPrizes.reduce((sum, p) => sum + p.probability, 0);
                                        const isProbValid = Math.abs(totalProb - 1) < 0.001;
                                        const isCountValid = currentPrizes.length >= 3 && currentPrizes.length <= 10;

                                        return (
                                            <div className="validation-box">
                                                <div className={`status-item ${isProbValid ? 'valid' : 'invalid'}`}>
                                                    總機率: {totalProb.toFixed(2)} (目標: 1.0)
                                                    {!isProbValid && <small> 請調整機率總和為 1</small>}
                                                </div>
                                                <div className={`status-item ${isCountValid ? 'valid' : 'invalid'}`}>
                                                    獎項數量: {currentPrizes.length} (目標: 3-10)
                                                    {currentPrizes.length < 3 && <small> 至少需 3 個獎項</small>}
                                                    {currentPrizes.length > 10 && <small> 最多 10 個獎項</small>}
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    <div className="table-wrapper">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '30%' }}>名稱</th>
                                                    <th style={{ width: '15%' }}>總數量</th>
                                                    <th style={{ width: '10%' }}>已中獎</th>
                                                    <th style={{ width: '10%' }}>剩餘</th>
                                                    <th style={{ width: '15%' }}>機率</th>
                                                    <th style={{ width: '20%' }}>操作</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(getSelectedCampaign().prizes || []).map(p => {
                                                    const won = p.wonCount || 0;
                                                    const remaining = p.quantity - won;
                                                    return (
                                                        <tr key={p.id}>
                                                            <td>
                                                                <input
                                                                    className="inline-input"
                                                                    value={p.name}
                                                                    onChange={(e) => handleUpdatePrize(p.id, { name: e.target.value })}
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    className="inline-input"
                                                                    value={p.quantity}
                                                                    onChange={(e) => handleUpdatePrize(p.id, { quantity: parseInt(e.target.value) || 0 })}
                                                                />
                                                            </td>
                                                            <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#666' }}>
                                                                {won}
                                                            </td>
                                                            <td style={{ textAlign: 'center', fontWeight: 'bold', color: remaining <= 0 ? 'red' : 'green' }}>
                                                                {remaining}
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    className="inline-input"
                                                                    value={p.probability}
                                                                    onChange={(e) => handleUpdatePrize(p.id, { probability: parseFloat(e.target.value) || 0 })}
                                                                />
                                                            </td>
                                                            <td><button className="del-btn" onClick={() => handleRemovePrize(p.id)}>刪除</button></td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="add-form">
                                        <Input label="獎項名稱" value={newPrize.name} onChange={(e) => setNewPrize({ ...newPrize, name: e.target.value })} />
                                        <div className="row">
                                            <Input label="數量" type="number" value={newPrize.quantity} onChange={(e) => setNewPrize({ ...newPrize, quantity: parseInt(e.target.value) })} />
                                            <Input label="機率" type="number" value={newPrize.probability} onChange={(e) => setNewPrize({ ...newPrize, probability: parseFloat(e.target.value) })} />
                                        </div>
                                        <Button onClick={handleAddPrize} variant="secondary">新增獎項</Button>
                                    </div>
                                </>
                            ) : <p>請先選擇一個活動</p>}
                        </div>
                    )}

                    {activeTab === 'customers' && (
                        <div className="section animate-fade-in">
                            <h3>全域客戶名單</h3>
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>客戶編號</th>
                                            <th>訂單號碼</th>
                                            <th>各活動剩餘次數</th>
                                            <th>操作</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {customers.map((c, idx) => (
                                            <tr key={idx}>
                                                <td>{c.id}</td>
                                                <td>{c.orderNumber}</td>
                                                <td>
                                                    {Object.entries(c.entitlements || {}).map(([campId, count]) => {
                                                        const campName = campaigns.find(cam => cam.id === campId)?.name || '未知活動';
                                                        return <div key={campId} className="tag">{campName}: {count}次</div>
                                                    })}
                                                </td>
                                                <td><button className="del-btn" onClick={() => handleRemoveCustomer(idx)}>刪除</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <h3>新增/更新客戶權限</h3>
                            <div className="add-form">
                                <div className="row">
                                    <Input label="客戶編號" value={newCustomer.id} onChange={(e) => setNewCustomer({ ...newCustomer, id: e.target.value })} />
                                    <Input label="訂單號碼" value={newCustomer.orderNumber} onChange={(e) => setNewCustomer({ ...newCustomer, orderNumber: e.target.value })} />
                                </div>
                                {selectedCampaignId ? (
                                    <div className="highlight-box">
                                        <p>將給予 <b>{getSelectedCampaign().name}</b></p>
                                        <Input label="增加抽獎次數" type="number" value={newCustomer.drawCount} onChange={(e) => setNewCustomer({ ...newCustomer, drawCount: e.target.value })} />
                                        <Button onClick={handleAddCustomer} variant="accent">確認新增/更新</Button>
                                    </div>
                                ) : <p style={{ color: 'red' }}>請先在上方選擇要給予次數的活動</p>}
                            </div>
                        </div>
                    )}

                    {activeTab === 'logs' && (
                        <div className="section animate-fade-in">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3>抽獎紀錄 (共 {logs.length} 筆)</h3>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <select
                                        value={logPageSize}
                                        onChange={(e) => { setLogPageSize(Number(e.target.value)); setLogPage(1); }}
                                        className="campaign-select"
                                        style={{ minWidth: 'auto' }}
                                    >
                                        <option value={50}>每頁 50 筆</option>
                                        <option value={100}>每頁 100 筆</option>
                                        <option value={500}>每頁 500 筆</option>
                                    </select>
                                    <Button onClick={exportLogsToCSV} variant="accent">匯出 Excel (CSV)</Button>
                                </div>
                            </div>

                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>時間</th>
                                            <th>客戶</th>
                                            <th>訂單</th>
                                            <th>活動</th>
                                            <th>獎項</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {getPaginatedLogs().map((log, idx) => (
                                            <tr key={idx}>
                                                <td>{new Date(log.timestamp).toLocaleString()}</td>
                                                <td>{log.customerId}</td>
                                                <td>{log.orderNumber}</td>
                                                <td>{log.campaignName}</td>
                                                <td style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>{log.prizeName}</td>
                                            </tr>
                                        ))}
                                        {logs.length === 0 && (
                                            <tr>
                                                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>目前尚無紀錄</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Controls */}
                            {logs.length > 0 && (
                                <div className="pagination" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center', marginTop: '1rem' }}>
                                    <Button
                                        onClick={() => setLogPage(p => Math.max(1, p - 1))}
                                        disabled={logPage === 1}
                                        variant="secondary"
                                    >
                                        上一頁
                                    </Button>
                                    <span>第 {logPage} 頁 / 共 {totalLogPages} 頁</span>
                                    <Button
                                        onClick={() => setLogPage(p => Math.min(totalLogPages, p + 1))}
                                        disabled={logPage === totalLogPages}
                                        variant="secondary"
                                    >
                                        下一頁
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'themes' && (
                        <div className="section animate-fade-in">
                            <h3>介面風格設定</h3>
                            <p style={{ marginBottom: '1rem' }}>當前主色調預覽：
                                <span style={{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: currentTheme.colors.primary, marginLeft: '10px', verticalAlign: 'middle', borderRadius: '4px' }}></span>
                                <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>{currentTheme.name}</span>
                            </p>

                            <div className="theme-grid">
                                {Object.values(themes).map((t) => (
                                    <div
                                        key={t.id}
                                        className={`theme-card ${activeThemeId === t.id ? 'active' : ''}`}
                                        onClick={() => setTheme(t.id)}
                                    >
                                        <div className="theme-preview" style={{ background: t.colors.background }}>
                                            <div className="preview-swatch" style={{ background: t.colors.primary }}></div>
                                            <div className="preview-swatch" style={{ background: t.colors.secondary }}></div>
                                            <div className="preview-swatch" style={{ background: t.colors.accent }}></div>
                                            <div className="preview-decoration">
                                                {(t.decoration && (t.decoration.includes('/') || t.decoration.includes('data:'))) ? (
                                                    <img src={t.decoration} alt="decoration" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                                                ) : t.decoration}
                                            </div>
                                        </div>
                                        <div className="theme-info">
                                            <h4>{t.name}</h4>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        .admin-container {
            width: 100%;
            max-width: 900px;
            background: #fff;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow);
            overflow: hidden;
        }
        .status-bar {
            background: #333;
            color: #fff;
            padding: 8px 16px;
            font-size: 0.9rem;
            text-align: right;
        }
        .toolbar {
            padding: 1rem;
            background: #f0f0f0;
            border-bottom: 1px solid #ddd;
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        .campaign-select {
            padding: 8px;
            border-radius: 4px;
            font-size: 1rem;
            min-width: 200px;
        }
        .tabs { display: flex; background: var(--color-background); border-bottom: 2px solid var(--color-secondary); }
        .tab { flex: 1; padding: 1rem; border: none; background: transparent; font-weight: bold; cursor: pointer; }
        .tab.active { background: #fff; border-bottom: 3px solid var(--color-primary); color: var(--color-primary); }
        .tab-content { padding: 2rem; }
        
        .list-group { margin-bottom: 2rem; border: 1px solid #eee; border-radius: 8px; }
        .list-item { padding: 1rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
        .list-item:last-child { border-bottom: none; }
        .list-item.selected { background: #fdf5e6; }
        .list-info { cursor: pointer; flex: 1; }
        
        .badge { background: var(--color-accent); font-size: 0.8rem; padding: 2px 6px; border-radius: 4px; margin-left: 8px; }
        .btn-sm { padding: 4px 8px; font-size: 0.8rem; border: none; border-radius: 4px; cursor: pointer; margin-left: 5px; }
        .btn-sm.danger { background: var(--color-error); color: white; }
        
        .table-wrapper { overflow-x: auto; margin-bottom: 2rem; border: 1px solid #eee; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px; border-bottom: 1px solid #eee; text-align: left; }
        th { background: #f9f9f9; }
        .tag { display: inline-block; background: #eee; padding: 2px 6px; border-radius: 4px; font-size: 0.8rem; margin: 2px; }
        
        .highlight-box { background: #e6f7ff; padding: 1rem; border-radius: 8px; border: 1px solid #91d5ff; margin-top: 1rem; }
        .add-form { background: #f9f9f9; padding: 1rem; border-radius: 8px; }
        .row { display: flex; gap: 1rem; } .row > * { flex: 1; }
        .del-btn { background: var(--color-error); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; }
        
        .validation-box {
            display: flex;
            gap: 1rem;
            margin-bottom: 1rem;
            padding: 10px;
            background: #fdfdfd;
            border-radius: 6px;
        }
        .status-item {
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: bold;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .status-item.valid { background: #d4edda; color: #155724; }
        .status-item.invalid { background: #f8d7da; color: #721c24; }
        .status-item small { font-weight: normal; margin-left: 5px; opacity: 0.8; }
        
        .inline-input {
            width: 100%;
            padding: 4px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-family: inherit;
        }
        .inline-input:focus {
            border-color: var(--color-primary);
            outline: none;
        }
        .theme-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 1rem;
        }
        .theme-card {
            border: 2px solid transparent;            border-radius: 8px;
            overflow: hidden;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .theme-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }
        .theme-card.active {
            border-color: var(--color-primary);
            box-shadow: 0 0 0 2px var(--color-primary);
        }
        .theme-preview {
            height: 100px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            gap: 5px;
        }
        .preview-swatch {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 1px solid rgba(0,0,0,0.1);
        }
        .preview-decoration {
            font-size: 2rem;
            position: absolute;
            bottom: 5px;
            right: 5px;
            opacity: 0.8;
        }
        .theme-info {
            padding: 10px;
            background: #f9f9f9;
            text-align: center;
        }
        .theme-info h4 {
            margin: 0;
            font-size: 0.9rem;
            color: #333;
        }
      `}</style>
        </Layout>
    );
};

export default Admin;
