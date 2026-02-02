'use client';

import { useState, useMemo, useCallback } from 'react';
import { ArrowUp, ArrowDown, DollarSign, Search } from 'lucide-react';
import { useConverterStore } from '@/stores/converterStore';
import { Card, CardHeader, CardContent, Button, Select, Input } from '@/components/ui';
import { CardItem } from './CardItem';
import styles from './CardList.module.css';

type SortField = 'productName' | 'cardNumber' | 'rarity' | 'variance';
type SortDirection = 'asc' | 'desc';

export function CardList() {
  const { cards, updateCard } = useConverterStore();
  const [sortField, setSortField] = useState<SortField>('productName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMassPrice, setShowMassPrice] = useState(false);
  const [selectedVariance, setSelectedVariance] = useState<string>('');
  const [massPrice, setMassPrice] = useState<string>('');

  const variances = useMemo(() => {
    const uniqueVariances = Array.from(new Set(cards.map((c) => c.variance).filter(Boolean)));
    return uniqueVariances.sort();
  }, [cards]);

  const filteredCards = useMemo(() => {
    if (!searchQuery.trim()) return cards;
    const query = searchQuery.toLowerCase().trim();
    return cards.filter((card) =>
      card.productName.toLowerCase().includes(query)
    );
  }, [cards, searchQuery]);

  const sortedCards = useMemo(() => {
    return [...filteredCards].sort((a, b) => {
      const aVal = a[sortField] || '';
      const bVal = b[sortField] || '';

      // Handle numeric sorting for card numbers
      if (sortField === 'cardNumber') {
        const aNum = parseInt(aVal.replace(/\D/g, ''), 10) || 0;
        const bNum = parseInt(bVal.replace(/\D/g, ''), 10) || 0;
        return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // String comparison for other fields
      const comparison = aVal.localeCompare(bVal);
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredCards, sortField, sortDirection]);

  const handleSortChange = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField]);

  const handleMassPriceApply = useCallback(() => {
    if (!selectedVariance || !massPrice) return;

    const price = parseFloat(massPrice);
    if (isNaN(price)) return;

    cards.forEach((card) => {
      if (card.variance === selectedVariance) {
        updateCard(card.id, { price });
      }
    });

    setShowMassPrice(false);
    setSelectedVariance('');
    setMassPrice('');
  }, [cards, selectedVariance, massPrice, updateCard]);

  if (cards.length === 0) {
    return null;
  }

  const uploadedCount = cards.filter((c) => c.uploadStatus === 'success').length;

  const sortOptions = [
    { value: 'productName', label: 'Product Name' },
    { value: 'cardNumber', label: 'Card Number' },
    { value: 'rarity', label: 'Rarity' },
    { value: 'variance', label: 'Variance' },
  ];

  return (
    <Card padding="none" className={styles.card}>
      <CardHeader
        title="Cards"
        subtitle={`${filteredCards.length}${filteredCards.length !== cards.length ? ` of ${cards.length}` : ''} cards • ${uploadedCount} images uploaded`}
        action={
          <div className={styles.headerActions}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowMassPrice(!showMassPrice)}
            >
              <DollarSign size={16} />
              <span>Mass Price</span>
            </Button>
          </div>
        }
      />
      <CardContent>
        <div className={styles.controls}>
          <div className={styles.searchRow}>
            <div className={styles.searchInput}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by card name..."
                className={styles.searchField}
              />
            </div>
          </div>

          <div className={styles.sortControls}>
            <span className={styles.sortLabel}>Sort by:</span>
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                className={`${styles.sortButton} ${sortField === opt.value ? styles.sortButtonActive : ''}`}
                onClick={() => handleSortChange(opt.value as SortField)}
              >
                {opt.label}
                {sortField === opt.value && (
                  sortDirection === 'asc' ? (
                    <ArrowUp size={14} />
                  ) : (
                    <ArrowDown size={14} />
                  )
                )}
              </button>
            ))}
          </div>

          {showMassPrice && (
            <div className={styles.massPrice}>
              <Select
                options={variances.map((v) => ({ value: v, label: v }))}
                value={selectedVariance}
                onChange={(e) => setSelectedVariance(e.target.value)}
                placeholder="Select variance..."
              />
              <Input
                type="number"
                step="0.01"
                value={massPrice}
                onChange={(e) => setMassPrice(e.target.value)}
                placeholder="Price"
                inputSize="sm"
              />
              <Button variant="primary" size="sm" onClick={handleMassPriceApply}>
                Apply
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowMassPrice(false)}>
                Cancel
              </Button>
            </div>
          )}
        </div>

        <div className={styles.grid}>
          {sortedCards.map((card) => (
            <CardItem key={card.id} card={card} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
