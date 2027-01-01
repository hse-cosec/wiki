---
title: Защищённые компьютерные сети (ОПЗС)
description: Полный учебный раздел по курсу «Основы построения защищённых компьютерных сетей» (5 курс) с лекциями, схемами, примерами правил iptables и BPF, практикумом и глоссарием.
course: 5
status: AI-draft
source: 144244_Ответник_по_ОПЗС_5_курс__2_модуль_1_pdf.md, Ответник_по_ОПЗС_5_курс_2_модуль_pdf.md, Лекции_по_ОПЗС_5_курс_2_модуль_pdf.md, comp-net-terms_pdf.md
sidebar:
  order: 1
---

## Структура курса

### Лекции

1. [Лекция 1. Архитектура сетей, модели ISO/OSI и TCP/IP, IP-адресация и DNS](./lectures/01-architecture-and-models/) — коммутация каналов и пакетов, соотношение ISO/OSI и TCP/IP, инкапсуляция, адресация IPv4, иерархия DNS, типы записей, коды ответов и DNSSEC (билет 1).
2. [Лекция 2. Архитектуры ЛВС, коммутация, VLAN, STP и программный мост Linux](./lectures/02-lan-switching-and-bridge/) — топологии, домены коллизий и широковещания, обучение таблицы FDB, access/trunk и IEEE 802.1Q, STP, программный мост `br0`, `ebtables` и `br_netfilter` (билеты 2, 15).
3. [Лекция 3. Маршрутизация TCP/IP, протокол ARP, атаки и защита на L2](./lectures/03-routing-arp-and-l2-defense/) — выбор маршрута по LPM, прямая и косвенная доставка, TTL, работа ARP/RARP/NDP, ARP-spoofing, DHCP snooping, Dynamic ARP Inspection и `arpwatch` (билет 3).
4. [Лекция 4. Некриптографическая защита TCP/IP: TCP-инъекции, IP- и DNS-spoofing](./lectures/04-non-crypto-defense-and-spoofing/) — слабости открытых протоколов (BOOTP/TFTP, NFS, Telnet), нумерация байтов и рукопожатие TCP, `tcpkill`, challenge ACK (RFC 5961), IP-spoofing, BCP 38, uRPF и защита DNS-резолвера (билет 4).
5. [Лекция 5. Межсетевые экраны: стратегии, три класса МЭ, фрагментация и мультихостовые архитектуры](./lectures/05-firewalls-levels-and-architectures/) — политика безопасности, факторы уязвимости сети, 8 задач МЭ, IP shaping, псевдозаголовок TCP/UDP, IP-фрагментация, `conntrack`, прокси-серверы (3-й класс), Bastion Host, DMZ, двойной периметр и BackBone (билеты 5, 6, 7, 9, 10).
6. [Лекция 6. NAT/PAT, FTP через NAT и криптографическая защита сетевого трафика](./lectures/06-nat-pat-and-crypto-protocols/) — статический/динамический, прямой/реверсный NAT, SNAT/DNAT/MASQUERADE, IPsplit, активный и пассивный FTP (ALG), влияние NAT на вредоносное ПО, а также TLS/SSL, VPN, PKI, SSH, DNSSEC и IPsec в объёме исходников (билет 8).
7. [Лекция 7. Подсистема Netfilter и фильтрация трафика с помощью iptables](./lectures/07-netfilter-and-iptables/) — таблицы (`filter`, `nat`, `mangle`, `raw`, `security`), встроенные и пользовательские цепочки, схема прохождения пакетов, `DROP`/`REJECT`/`LOG`, настройка шлюза с DMZ, NAT и безопасный откат правил (билеты 11, 12).
8. [Лекция 8. СОВ/СОА, снифферы, зеркалирование портов, libpcap и сканирование сетей](./lectures/08-ids-sniffers-mirroring-and-scanning/) — NIDS/HIDS, IPS, DPI, Snort/Suricata, метрики качества (TP/FP/TN/FN, Recall, FPR, Precision), правовые рамки РФ (152-ФЗ, 126-ФЗ), `dsniff`/`sslstrip`/`SSLKEYLOGFILE`, SPAN/RSPAN/ERSPAN/TAP, BPF, `tcpdump`/`tcpick`/`Wireshark`/`tshark`/`arpwatch`, диагностика, учёт активов, Nmap и оценка уязвимостей (билеты 13, 14, 16–20).

### Практикум и справочные материалы

1. [Практикум. Расчётные задачи и разборы по IP, маршрутизации, iptables, BPF, SPAN и IDS](./practices/01-iptables-and-libpcap-practice/) — пошаговые решения типовых экзаменационных задач с проверкой под спойлерами.
2. [Глоссарий. Основные термины компьютерных сетей](./practices/02-network-terms-glossary/) — структурированный словарь определений на основе учебного глоссария курса (стандарты IEEE 802, протоколы маршрутизации, среды передачи, термины ЛВС/WAN, мобильные поколения 1G–5G).

## Соответствие экзаменационным билетам (01–20)

| Билеты | Тема | Страница |
| :--- | :--- | :--- |
| 01 | Сеть Internet, модели TCP/IP и ISO/OSI, IP-хост, DNS | [Лекция 1](./lectures/01-architecture-and-models/) |
| 02, 15 | Архитектуры ЛВС, коммутаторы, VLAN, STP, Bridge в Linux | [Лекция 2](./lectures/02-lan-switching-and-bridge/) |
| 03 | Маршрутизация TCP/IP, ARP, атаки и защита | [Лекция 3](./lectures/03-routing-arp-and-l2-defense/) |
| 04 | Некриптографическая защита TCP/IP, TCP-инъекция, IP- и DNS-spoofing | [Лекция 4](./lectures/04-non-crypto-defense-and-spoofing/) |
| 05–07, 09–10 | Firewall, стратегии, уровни 1–3, Proxy, мультихостовые МЭ | [Лекция 5](./lectures/05-firewalls-levels-and-architectures/) |
| 08 | NAT: типы, механизм, FTP и безопасность (+ криптозащита) | [Лекция 6](./lectures/06-nat-pat-and-crypto-protocols/) |
| 11–12 | `iptables`: таблицы, цепочки, правила и построение защиты | [Лекция 7](./lectures/07-netfilter-and-iptables/) |
| 13–14, 16–20 | СОА/СОВ, снифферы, SPAN, `libpcap`, анализаторы, учёт узлов и Nmap | [Лекция 8](./lectures/08-ids-sniffers-mirroring-and-scanning/) |

## Особенности разметки и точности

- Все формулы, таблицы, схемы прохождения пакетов и примеры команд опираются на исходные конспекты, ответник и глоссарий курса.
- Места, где в исходных материалах тема лишь упомянута (например, детали криптопротоколов IPsec/IKE или расширенные сценарии SSH), явно отмечены выносками `:::caution[Требует проверки]` без додумывания.
- Темы, которые в исходниках полностью отсутствуют (например, атаки на BGP или 802.1X), в конспект не добавлялись как якобы изученные.
