import { createContext, useContext } from 'react';
import { defaultCertification, type Certification } from './certifications';
import { paths, studyPath } from './paths';

/** The certification the learner is currently studying; set from the URL by the app shell. */
export const CertContext = createContext<Certification>(defaultCertification);

export function useCert() {
  const cert = useContext(CertContext);
  return {
    cert,
    /** Path inside this certification's hub, e.g. to('practice?domain=2'). */
    to: (sub = '') => paths.cert(cert.id, sub),
    link: (path: string) => studyPath(cert.id, path),
    domain: (id: number) => cert.domains.find((d) => d.id === id),
  };
}
