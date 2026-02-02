'use client';

import Image from 'next/image';
import {
  InventoryUploader,
  ConfigurationPanel,
  MainImageUpload,
  CardList,
  ConvertButton,
  EbayPanel,
} from '@/components/converter';
import { SuccessAnimation } from '@/components/animations';
import { useConverterStore } from '@/stores/converterStore';
import styles from './page.module.css';

export default function Home() {
  const { cards } = useConverterStore();

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <Image
            src="/design/references/science.png"
            alt="Card Upload Assistant Logo"
            width={48}
            height={48}
            className={styles.logoImage}
            priority
          />
        </div>
        <div>
          <h1 className={styles.title}>Card Upload Assistant</h1>
          <p className={styles.subtitle}>
            Convert your card inventory to eBay bulk upload format
          </p>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.sidebar}>
          <InventoryUploader />
          <ConfigurationPanel />
          <MainImageUpload />
          <EbayPanel />
        </div>

        <div className={styles.content}>
          {cards.length > 0 ? (
            <>
              <CardList />
              <ConvertButton />
            </>
          ) : (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                  />
                </svg>
              </div>
              <h2 className={styles.emptyTitle}>No cards loaded</h2>
              <p className={styles.emptyText}>
                Upload a CSV or XLSX inventory file to get started.
                <br />
                Your cards will appear here for review before conversion.
              </p>
            </div>
          )}
        </div>
      </div>

      <SuccessAnimation />
    </main>
  );
}
