## Суть

- Дата релиза: 16 декабря 2026
- Всего улучшений: 69 (12 stable, 28 beta, 29 alpha)
- Pod-level resources и in-place resize — stable
- Dynamic Containers — alpha (добавление/удаление контейнеров в работающем поде)
- DRA partitionable devices — stable (деление GPU между подами)
- Breaking changes: удалено 30 feature gates, изменено поведение LimitedSwap

## Технические детали

Pod-level resources позволяют задать общий бюджет CPU и памяти для всех контейнеров в поде через `spec.resources`, вместо указания ресурсов для каждого контейнера отдельно. In-place resize теперь stable — можно менять ресурсы пода без его пересоздания.

Dynamic Containers (alpha) добавляет subresource `pods/dynamic`, через который можно добавлять и удалять контейнеры в работающем Linux-поде. Это полезно для AI-агентов и короткоживущих задач, которые не требуют создания нового пода.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: example
spec:
  resources:  # общий бюджет для всех контейнеров
    requests:
      cpu: "500m"
      memory: "256Mi"
    limits:
      cpu: "1"
      memory: "512Mi"
  containers:
  - name: app
    image: nginx
  - name: agent
    image: sidecar
```

Breaking changes:
- Удалено 30 feature gates (InPlacePodVerticalScaling, NodeSwap, DynamicResourceAllocation и др.) — если они есть в конфиге, компонент не запустится
- На LimitedSwap-нодах поды, у которых pod-level memory request равен limit, не получают swap вообще
- Удалены переменные окружения `KUBECTL_REMOTE_COMMAND_WEBSOCKETS` и `KUBECTL_PORT_FORWARD_WEBSOCKETS` — kubectl теперь всегда использует WebSockets

## Что это значит для вас

Перед обновлением проверьте:
- Удалите все 30 удалённых feature gates из kubelet, kubeadm и kube-proxy ConfigMap
- Найдите поды на LimitedSwap-нодах, где pod-level memory request равен limit — они потеряют swap
- Убедитесь, что runtime поддерживает CRI RuntimeConfig (containerd 2.0+, CRI-O 1.28+)

Dynamic Containers особенно интересен для AI-инфраструктуры: можно переиспользовать один под для множества коротких задач без накладных расходов на создание нового пода.

## Источники

- [Kubernetes v1.38 Release Announcement](https://kubernetes.io/blog/2026/12/16/kubernetes-v1-38-release/)
- [Kubernetes 1.38: Breaking Changes and What's New](https://scaleops.com/blog/kubernetes-1-38/)