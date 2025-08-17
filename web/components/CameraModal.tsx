import React, { useState } from 'react';
import {
  Modal,
  Text,
  Spinner,
  Box,
  BlockStack,
  Button,
  Banner,
} from '@shopify/polaris';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanResult?: (result: string) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onScanResult,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if Shopify App Bridge Scanner is available
  const isScannerAvailable = () => {
    return !!(window as any).shopify?.scanner;
  };

  const startScanning = async () => {
    if (!isScannerAvailable()) {
      setError('Scanner is not available. This feature requires the app to be running within Shopify admin.');
      return;
    }

    try {
      setIsScanning(true);
      setError(null);

      const shopify = (window as any).shopify;
      const result = await shopify.scanner.capture();

      if (result && result.payload) {
        onScanResult?.(result.payload);
        onClose();
      }
    } catch (err) {
      let errorMessage = 'Failed to scan barcode';
      
      if (err instanceof Error) {
        switch (err.message) {
          case 'User cancelled':
          case 'cancelled':
            // User cancelled scanning, don't show an error
            break;
          case 'Scanner not supported':
            errorMessage = 'Barcode scanning is not supported on this device.';
            break;
          case 'Permission denied':
            errorMessage = 'Camera permission was denied. Please allow camera access to scan barcodes.';
            break;
          default:
            errorMessage = `Scanner error: ${err.message}`;
        }
      }
      
      if (errorMessage !== 'Failed to scan barcode') {
        setError(errorMessage);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleClose = () => {
    setIsScanning(false);
    setError(null);
    onClose();
  };

  const renderContent = () => {
    if (!isScannerAvailable()) {
      return (
        <Box padding="600">
          <BlockStack align="center" gap="400">
            <Banner title="Scanner Not Available" tone="warning">
              <Text as="p" variant="bodyMd">
                The barcode scanner requires this app to be running within Shopify admin. 
                Please access this feature from your Shopify admin panel.
              </Text>
            </Banner>
          </BlockStack>
        </Box>
      );
    }

    if (isScanning) {
      return (
        <Box padding="600">
          <BlockStack align="center" gap="400">
            <Spinner size="large" />
            <Text as="p" variant="bodyMd" alignment="center">
              Opening camera for barcode scanning...
            </Text>
            <Text as="p" variant="bodySm" alignment="center" tone="subdued">
              Point your camera at a barcode to scan it
            </Text>
          </BlockStack>
        </Box>
      );
    }

    if (error) {
      return (
        <Box padding="600">
          <BlockStack align="center" gap="400">
            <Banner title="Scanner Error" tone="critical">
              <Text as="p" variant="bodyMd">
                {error}
              </Text>
            </Banner>
            
            <Button onClick={startScanning}>
              Try Again
            </Button>
          </BlockStack>
        </Box>
      );
    }

    return (
      <Box padding="600">
        <BlockStack align="center" gap="400">
          <Text as="h2" variant="headingMd" alignment="center">
            Ready to Scan
          </Text>
          
          <Text as="p" variant="bodyMd" alignment="center">
            Click the button below to open the camera and scan a barcode.
          </Text>
          
          <Button 
            variant="primary" 
            onClick={startScanning}
            size="large"
          >
            Start Scanning
          </Button>
          
          <Box paddingBlockStart="400">
            <Banner tone="info">
              <BlockStack gap="200">
                <Text as="p" variant="bodyMd">
                  <strong>How to scan:</strong>
                </Text>
                <ul style={{ marginLeft: '20px', fontSize: '14px' }}>
                  <li>Click "Start Scanning" to open the camera</li>
                  <li>Point your camera at a barcode</li>
                  <li>The scanner will automatically detect and read the barcode</li>
                  <li>The result will be processed automatically</li>
                </ul>
              </BlockStack>
            </Banner>
          </Box>
        </BlockStack>
      </Box>
    );
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Barcode Scanner"
      primaryAction={{
        content: 'Close',
        onAction: handleClose,
      }}
    >
      <Modal.Section>
        {renderContent()}
      </Modal.Section>
    </Modal>
  );
};

export default CameraModal;