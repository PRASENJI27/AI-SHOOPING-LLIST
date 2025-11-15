import React, { useState, useCallback } from 'react';
import { generateShoppingList, ShoppingListItem } from '../services/geminiService';
import { BoltIcon } from './icons/BoltIcon';
import { SendIcon } from './icons/SendIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { FigmaIcon } from './icons/FigmaIcon';
import { GitHubIcon } from './icons/GitHubIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SmsIcon } from './icons/SmsIcon';

interface ListItem extends ShoppingListItem {
    id: number;
}

const ShoppingListForm: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('a week of groceries for a vegetarian couple');
    const [shoppingList, setShoppingList] = useState<ListItem[]>([]);
    const [email, setEmail] = useState<string>('');
    const [phone, setPhone] = useState<string>('8927164272');
    const [newItem, setNewItem] = useState({ item: '', quantity: '' });

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string>('');

    const handleGenerateList = useCallback(async () => {
        if (!prompt.trim()) {
            setError('Please enter a description for your shopping list.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setStatusMessage('');
        try {
            const list = await generateShoppingList(prompt);
            setShoppingList(list.map((item, index) => ({ ...item, id: Date.now() + index })));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'An unknown error occurred.');
            setShoppingList([]);
        } finally {
            setIsLoading(false);
        }
    }, [prompt]);

    const formatListToString = () => {
       return shoppingList
            .map(item => `- ${item.item}${item.quantity ? ` (${item.quantity})` : ''}`)
            .join('\n');
    }

    const handleSendWhatsApp = () => {
        if (shoppingList.length === 0) {
            setStatusMessage('Generate or add items to the list first.');
            setTimeout(() => setStatusMessage(''), 4000);
            return;
        }
        const whatsappNumber = '918927164272';
        const listText = `Here is the shopping list you requested:\n\n${formatListToString()}`;
        const encodedList = encodeURIComponent(listText);
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedList}`;
        
        window.open(whatsappUrl, '_blank');
        
        setStatusMessage('Opening WhatsApp...');
        setTimeout(() => setStatusMessage(''), 4000);
    };

    const handleSendEmail = () => {
         if (shoppingList.length === 0) {
            setStatusMessage('Generate or add items to the list first.');
            setTimeout(() => setStatusMessage(''), 4000);
            return;
        }
        if (!email.trim()) {
            setStatusMessage('Please enter an email address to send the list.');
             setTimeout(() => setStatusMessage(''), 4000);
            return;
        }
        const subject = "Your Shopping List";
        const body = `Here is your shopping list:\n\n${formatListToString()}`;
        const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoLink;
        setStatusMessage('Opening email client...');
    };

    const handleSendSms = () => {
        if (shoppingList.length === 0) {
            setStatusMessage('Generate or add items to the list first.');
            setTimeout(() => setStatusMessage(''), 4000);
            return;
        }
        if (!phone.trim()) {
            setStatusMessage('Please enter a phone number to send the SMS.');
            setTimeout(() => setStatusMessage(''), 4000);
            return;
        }
        const body = `Your Shopping List:\n\n${formatListToString()}`;
        const smsLink = `sms:${phone.trim()}?body=${encodeURIComponent(body)}`;
        window.location.href = smsLink;
        setStatusMessage('Opening messaging app...');
    };
    
    const handleReset = () => {
        setShoppingList([]);
        setError(null);
        setStatusMessage('');
    }

    const handleItemUpdate = (id: number, field: 'item' | 'quantity', value: string) => {
        setShoppingList(currentList =>
            currentList.map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const handleRemoveItem = (id: number) => {
        setShoppingList(currentList => currentList.filter(item => item.id !== id));
    };

    const handleAddItem = () => {
        if (!newItem.item.trim()) return;
        const newListItem: ListItem = {
            id: Date.now(),
            item: newItem.item.trim(),
            quantity: newItem.quantity.trim() || '1',
        };
        setShoppingList(currentList => [...currentList, newListItem]);
        setNewItem({ item: '', quantity: '' });
    };


    return (
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-6">
            <div className="inline-flex items-center bg-gray-800/50 backdrop-blur-sm text-sm px-4 py-2 rounded-full border border-gray-700">
                <BoltIcon className="w-4 h-4 mr-2 text-blue-400" />
                Introducing AI Shopping Lists
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
                What will you <span className="text-blue-400">buy</span> today?
            </h1>
            <p className="text-lg text-gray-400 max-w-xl">
                Create your shopping list by chatting with AI. Never forget an item again.
            </p>

            <div className="w-full mt-6 bg-[#1c202a]/80 backdrop-blur-md border border-gray-700 rounded-2xl p-4 shadow-2xl shadow-black/20">
                {shoppingList.length === 0 ? (
                    <>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Let's build a shopping list for..."
                            className="w-full h-24 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none resize-none text-lg"
                            disabled={isLoading}
                        />
                        <div className="flex items-center justify-end mt-4">
                            <button
                                onClick={handleGenerateList}
                                disabled={isLoading}
                                className="inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:bg-blue-800 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <SpinnerIcon className="w-5 h-5 animate-spin" /> : 'Generate list'}
                                {!isLoading && <SendIcon className="w-4 h-4 ml-2 transform -rotate-45" />}
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="space-y-3 max-h-64 overflow-y-auto p-2 bg-gray-900/50 rounded-lg">
                            {shoppingList.map((listItem) => (
                                <div key={listItem.id} className="flex items-center gap-2 group">
                                    <input
                                        type="text"
                                        value={listItem.item}
                                        onChange={(e) => handleItemUpdate(listItem.id, 'item', e.target.value)}
                                        className="flex-grow bg-transparent border-b border-gray-700 focus:outline-none focus:border-blue-400 p-1 text-gray-200"
                                        placeholder="Item name"
                                    />
                                    <input
                                        type="text"
                                        value={listItem.quantity}
                                        onChange={(e) => handleItemUpdate(listItem.id, 'quantity', e.target.value)}
                                        className="w-28 bg-transparent border-b border-gray-700 focus:outline-none focus:border-blue-400 p-1 text-gray-400"
                                        placeholder="Quantity"
                                    />
                                    <button onClick={() => handleRemoveItem(listItem.id)} className="text-gray-600 hover:text-red-400 transition-colors opacity-50 group-hover:opacity-100">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 mt-4 border-t border-gray-800 pt-4">
                            <input
                                type="text"
                                placeholder="Add new item"
                                value={newItem.item}
                                onChange={(e) => setNewItem({ ...newItem, item: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                                className="flex-grow bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                                type="text"
                                placeholder="Quantity"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                                className="w-28 bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button onClick={handleAddItem} className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Add</button>
                        </div>
                        
                        <div className="mt-4 border-t border-gray-800 pt-4 space-y-2">
                             <input 
                                type="email" 
                                placeholder="your@email.com (for email sending)"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                             <input 
                                type="tel" 
                                placeholder="Your phone number (for SMS)"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                         <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-800">
                            <button onClick={handleReset} className="text-gray-400 hover:text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-700/50 transition-colors">Start Over</button>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleSendEmail}
                                    disabled={!email.trim()}
                                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gray-600 rounded-lg hover:bg-gray-700 transition-colors duration-200 disabled:bg-gray-800 disabled:cursor-not-allowed"
                                >
                                    <SendIcon className="w-4 h-4" />
                                </button>
                                 <button
                                    onClick={handleSendSms}
                                    disabled={!phone.trim()}
                                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors duration-200 disabled:bg-indigo-800 disabled:cursor-not-allowed"
                                >
                                    <SmsIcon className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={handleSendWhatsApp}
                                    className="inline-flex items-center justify-center px-4 py-2 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200"
                                >
                                    <WhatsAppIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {error && <p className="text-red-400 mt-4">{error}</p>}
            {statusMessage && <p className="text-blue-300 mt-4">{statusMessage}</p>}

            <div className="flex items-center gap-4 mt-8 text-gray-500">
                <span>or import from</span>
                <button className="inline-flex items-center gap-2 px-3 py-1 border border-gray-700 rounded-md hover:bg-gray-800 transition-colors">
                    <FigmaIcon className="w-4 h-4" /> Figma
                </button>
                <button className="inline-flex items-center gap-2 px-3 py-1 border border-gray-700 rounded-md hover:bg-gray-800 transition-colors">
                    <GitHubIcon className="w-4 h-4" /> GitHub
                </button>
            </div>
        </div>
    );
};

export default ShoppingListForm;