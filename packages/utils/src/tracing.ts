import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-otlp-http';

export function initializeTracing(serviceName: string, otlpEndpoint?: string) {
  try {
    const traceExporter = otlpEndpoint
      ? new OTLPTraceExporter({
          url: `${otlpEndpoint}/v1/traces`,
        })
      : undefined;

    const sdk = new NodeSDK({
      serviceName,
      traceExporter: traceExporter as any, // Type assertion to handle version incompatibility
      instrumentations: [
        getNodeAutoInstrumentations({
          '@opentelemetry/instrumentation-fs': {
            enabled: false,
          },
        }),
      ],
    });

    sdk.start();

    return sdk;
  } catch (error) {
    // Gracefully handle tracing initialization errors
    // Tracing is optional, so we don't want to crash the app
    console.warn('Failed to initialize OpenTelemetry tracing:', error);
    console.warn('Tracing will be disabled. This is not critical for application functionality.');
    return null;
  }
}
