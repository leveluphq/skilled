import vm from 'vm';
import { readMeasurement } from 'utils/client/measureFunction';
import { inputKinds, sizesFor } from '../growth';
import { countSteps } from '../stepCounter';
import { stepWorker } from '../stepWorker';

/** Runs the Big O calculator's worker outside a browser. */
export const measureInNode = (code: string, kindId: string, args = '') => {
  const kind = inputKinds.find(({ id }) => id === kindId)!;
  const messages: any[] = [];
  const context = vm.createContext({
    performance,
    postMessage: (message: unknown) => messages.push(JSON.parse(JSON.stringify(message))),
    data: {
      ...countSteps(code),
      args,
      inputs: kind.varieties.map((variety) => ({
        kind: variety.kind,
        sizes: sizesFor(variety.kind),
        extra: kind.extra,
      })),
    },
  });
  vm.runInContext('var self = globalThis;', context);
  vm.runInContext(stepWorker, context);
  vm.runInContext('onmessage({ data })', context, { timeout: 30000 });
  const error: string = messages.find((message) => message.error)?.error || '';
  return { error, ...readMeasurement(kindId, messages) };
};
