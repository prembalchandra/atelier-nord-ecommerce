import { Clock, MapPin } from 'lucide-react';
import type { MapEmbedSection as MapEmbedData } from '@/types/strapi';
import { Button } from '@/components/ui/Button';

export function MapEmbedSection({ data }: { data: MapEmbedData }) {
  if (data.isVisible === false || !data.mapEmbedUrl) return null;

  return (
    <section className="section-spacing section-surface" aria-label={data.title}>
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.subtitle ? <p className="section-subtitle">{data.subtitle}</p> : null}
          </div>
          {data.directionsUrl ? (
            <Button href={data.directionsUrl} variant="primary" isExternal>
              {data.directionsLabel || 'Get Directions →'}
            </Button>
          ) : null}
        </div>

        <div className="map-card">
          {(data.addressLabel || data.hoursLabel) ? (
            <div className="map-info-strip">
              {data.addressLabel ? (
                <span className="map-info-item">
                  <MapPin size={16} aria-hidden="true" />
                  <span>{data.addressLabel}</span>
                </span>
              ) : null}
              {data.hoursLabel ? (
                <span className="map-info-item">
                  <Clock size={16} aria-hidden="true" />
                  <span>{data.hoursLabel}</span>
                </span>
              ) : null}
            </div>
          ) : null}

          <div className="map-frame-wrap">
            <iframe
              src={data.mapEmbedUrl}
              title={data.title}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="map-iframe"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
