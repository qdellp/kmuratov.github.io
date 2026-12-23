const imgCog = "https://www.figma.com/api/mcp/asset/0fd463b7-9903-4083-a7e3-86f9ca2c09fa.svg";
const imgSearch = "https://www.figma.com/api/mcp/asset/76d3aab4-ef82-40a1-9ed1-da8a7e2dce4d.svg";
const imgFilter = "https://www.figma.com/api/mcp/asset/80ee55ed-49c1-4018-8193-f0f53daeaf72.svg";
const imgAngleDown = "https://www.figma.com/api/mcp/asset/f0665620-4d71-4ff0-89e7-85aeb2e074bc.svg";
const imgCheck = "https://www.figma.com/api/mcp/asset/8d8de294-a477-4eaa-8763-06f1854bd64f.svg";
const imgFile = "https://www.figma.com/api/mcp/asset/c31e5352-7b46-45ad-94e8-9a44ea27c3dc.svg";
const imgDesktop = "https://www.figma.com/api/mcp/asset/39af0548-61f9-433a-ac16-e7081027387a.svg";
const imgTimes = "https://www.figma.com/api/mcp/asset/38085e80-dde8-418a-a609-9552a798c8bb.svg";
const imgAngleLeft = "https://www.figma.com/api/mcp/asset/7a776459-2197-4208-bc24-f43358e75f18.svg";
const imgAngleRight = "https://www.figma.com/api/mcp/asset/c874bc9f-503c-4b99-94df-da4303be86b3.svg";
const imgChevronDown = "https://www.figma.com/api/mcp/asset/44943e23-0278-410f-936b-630109561f2c.svg";
const imgLeftIcon = "https://www.figma.com/api/mcp/asset/c8ce324f-512c-4d69-8467-7e0238515ac0.svg";
const imgDisk = "https://www.figma.com/api/mcp/asset/865f8edc-4e7e-427d-8a82-dbd52bf2828e.svg";
const imgWritelist = "https://www.figma.com/api/mcp/asset/92d8a993-32e4-4ac4-90b0-2fe4a2a35106.svg";
const imgAutomatization = "https://www.figma.com/api/mcp/asset/076e6de9-a0b9-45c2-ac84-8626f24db845.svg";
const imgInfolist = "https://www.figma.com/api/mcp/asset/de22e512-fb83-48bd-bcad-283f07e5ac7d.svg";
const imgCatalog = "https://www.figma.com/api/mcp/asset/d7b37e02-cebd-4fbb-95d0-a1eb6e779e1c.svg";
const imgUsers = "https://www.figma.com/api/mcp/asset/151c7176-ce7c-41a9-8d16-94e548fca6a4.svg";
const imgLeftIcon1 = "https://www.figma.com/api/mcp/asset/4ed1355a-ee5a-4ec0-82dd-c7eff49615e3.svg";

type ScrollpanelBarProps = {
  className?: string;
  focus?: "False";
};

function ScrollpanelBar({ className, focus = "False" }: ScrollpanelBarProps) {
  return <div className={className || "bg-[var(--scrollpanel\\/bar\\/background,#e2ecfa)] h-[100px] relative rounded-[var(--scrollpanel\\/bar\\/border\\/radius,4px)] w-[4px]"} data-node-id="12886:261" />;
}

type CheckboxProps = {
  className?: string;
  disabled?: "False";
  filled?: "False";
  focus?: "False";
  hover?: boolean;
  label?: string;
  selected?: boolean;
  showLabel?: boolean;
  size?: "Normal";
};

function Checkbox({ className, disabled = "False", filled = "False", focus = "False", hover = false, label = "Label", selected = false, showLabel = true, size = "Normal" }: CheckboxProps) {
  return (
    <div className={className || "content-stretch flex gap-[7px] items-center relative rounded-[6px]"} data-node-id="12886:189">
      <div className="bg-[var(--checkbox\/background,white)] border border-[var(--checkbox\/border\/color,#cbd9ea)] border-solid relative rounded-[var(--checkbox\/border\/radius,4px)] shrink-0 size-[17.5px]" data-node-id="12886:190" data-name="checkbox" />
      {showLabel && (
        <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--app\/font\/size,14px)] whitespace-nowrap" data-node-id="12886:191">
          {label}
        </p>
      )}
    </div>
  );
}

type DatatableHeaderCellProps = {
  className?: string;
  gridLines?: "False";
  header?: string;
  hover?: boolean;
  selected?: boolean;
  size?: "Default";
  sortable?: boolean;
  sortOrder?: "N/A";
  type?: "Checkbox" | "Name";
};

function DatatableHeaderCell({ className, gridLines = "False", header = "Header", hover = false, selected = false, size = "Default", sortable = false, sortOrder = "N/A", type = "Name" }: DatatableHeaderCellProps) {
  const isDefaultAndFalseAndFalseAndFalseAndFalseAndNAAndName = size === "Default" && gridLines === "False" && !sortable && !hover && !selected && sortOrder === "N/A" && type === "Name";
  return (
    <div className={className || `${String.raw`bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center px-[14px] relative w-[478px] `}${isDefaultAndFalseAndFalseAndFalseAndFalseAndNAAndName ? "pb-[13.5px] pt-[12.5px]" : "pb-[11.5px] pt-[10.5px]"}`} id={isDefaultAndFalseAndFalseAndFalseAndFalseAndNAAndName ? "node-12886_186" : "node-12886_166"}>
      {size === "Default" && gridLines === "False" && !sortable && !hover && !selected && sortOrder === "N/A" && type === "Checkbox" && <Checkbox className="relative rounded-[6px] shrink-0" showLabel={false} />}
      {isDefaultAndFalseAndFalseAndFalseAndFalseAndNAAndName && (
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/header\/cell\/color,#4e6ba5)] text-ellipsis whitespace-nowrap" data-node-id="12886:187">
          {header}
        </p>
      )}
    </div>
  );
}

function Component({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex items-center relative w-[1130px]"} data-node-id="12886:6610" data-name="шапка-таблица-заявки">
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center pb-[11.5px] pt-[10.5px] px-[14px] relative shrink-0" type="Checkbox" />
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center min-w-px pb-[13.5px] pt-[12.5px] px-[14px] relative" header="Дата регистрации" />
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center min-w-px pb-[13.5px] pt-[12.5px] px-[14px] relative" header="Заявление-квитанци..." />
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center min-w-px pb-[13.5px] pt-[12.5px] px-[14px] relative" header="Количество СИ" />
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center min-w-px pb-[13.5px] pt-[12.5px] px-[14px] relative" header="Статус оплаты" />
      <div className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center min-w-px pb-[13.5px] pt-[12.5px] px-[14px] relative" data-node-id="12886:6616" data-name="datatable-header-cell">
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/header\/cell\/color,#4e6ba5)] text-ellipsis whitespace-nowrap" data-node-id="I12886:6616;3643:35937">
          Заказчик
        </p>
      </div>
      <DatatableHeaderCell className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-start justify-center pb-[13.5px] pt-[12.5px] px-[14px] relative shrink-0 w-[170px]" header="Прогресс выполнения" />
      <div className="bg-[var(--datatable\/header\/cell\/background,#f5f8fc)] border-[var(--datatable\/header\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col gap-[var(--datatable\/header\/cell\/gap,7px)] h-[42px] items-center justify-center pb-px relative shrink-0 w-[24px]" data-node-id="12886:6618" data-name="datatable-settings">
        <div className="h-[35px] relative rounded-[4px] shrink-0 w-[24px]" data-node-id="I12886:6618;2600:175723" data-name="togglebutton">
          <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center p-[var(--togglebutton\/padding,3.5px)] relative size-full">
            <div className="relative rounded-[var(--togglebutton\/content\/border\/radius,6px)] shrink-0 w-[27px]" data-node-id="I12886:6618;2600:175724" data-name="content">
              <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end px-[10.5px] py-[3.5px] relative size-full">
                <div className="relative shrink-0 size-[14px]" data-node-id="I12886:6618;2600:175725" data-name="cog">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCog} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Component101() {
  return (
    <div className="bg-white overflow-clip relative rounded-[10px] size-full" data-node-id="12886:10960" data-name="1.0.1 Заявки / Чекбокс">
      <div className="absolute bg-white content-stretch flex flex-col h-[824px] items-start left-[93px] right-[20px] rounded-[8px] top-[96px]" data-node-id="12886:10965" data-name="Orders">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-h-px relative w-full" data-node-id="12886:10966">
          <div className="content-stretch flex flex-col gap-[10px] items-start relative shrink-0 w-full" data-node-id="12886:10967" data-name="search-filter-header">
            <div className="content-stretch flex gap-[10px] h-[35px] items-end justify-center relative shrink-0 w-full" data-node-id="I12886:10967;1399:119487" data-name="header">
              <div className="content-stretch flex flex-[1_0_0] gap-[12px] h-[35px] items-center min-w-px relative" data-node-id="I12886:10967;627:96052" data-name="left side">
                <div className="content-stretch flex flex-col gap-[var(--inputtext\/lable\/gap,5px)] h-full items-start relative shrink-0 w-[320px]" data-node-id="I12886:10967;627:96053" data-name="inputtext">
                  <div className="bg-[var(--inputtext\/background,white)] border border-[var(--inputtext\/border\/color,#cbd9ea)] border-solid content-stretch flex gap-[10.5px] items-center overflow-clip px-[var(--inputtext\/padding\/x,11.5px)] py-[var(--inputtext\/padding\/y,9px)] relative rounded-[var(--inputtext\/border\/radius,6px)] shrink-0 w-full" data-node-id="I12886:10967;627:96053;25:889" data-name="input">
                    <div className="h-[14px] relative shrink-0 w-[13.825px]" data-node-id="I12886:10967;627:96053;1729:42064" data-name="search">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSearch} />
                    </div>
                    <div className="flex-[1_0_0] min-w-px relative" data-node-id="I12886:10967;627:96053;1884:41183" data-name="content">
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                        <div className="content-stretch flex items-start overflow-clip relative shrink-0 w-full" data-node-id="I12886:10967;627:96053;1809:42105" data-name="_inputtext-content">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--floatlabel\/focus\/color,#6d88bd)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10967;627:96053;1809:42105;4275:52783">
                            Поиск
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I12886:10967;4333:212395" data-name="filter buttons">
                  <div className="bg-[var(--button\/secondary\/background,#e2ecfa)] border border-[var(--button\/secondary\/border\/color,#e2ecfa)] border-solid content-stretch flex items-center justify-center px-px py-[var(--button\/padding\/y,9px)] relative rounded-[var(--button\/border\/radius,6px)] shrink-0 size-[35px]" data-node-id="I12886:10967;4333:212395;4333:212189" data-name="button">
                    <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10967;4333:212395;4333:212189;11:373" data-name="check">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFilter} />
                    </div>
                  </div>
                  <div className="content-stretch flex items-center justify-center py-[var(--button\/sm\/padding\/y,5.25px)] relative rounded-[var(--button\/border\/radius,6px)] shrink-0 size-[24px]" data-node-id="I12886:10967;4333:212395;4333:212190" data-name="button-small">
                    <div className="relative shrink-0 size-[12.25px]" data-node-id="I12886:10967;4333:212395;4333:212190;7593:169174" data-name="check">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAngleDown} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border border-[var(--datatable\/base\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative rounded-tl-[6px] rounded-tr-[6px] w-full" data-node-id="12886:10968" data-name="Шаблон таблицы">
            <Component className="content-stretch flex items-center relative shrink-0 w-full" />
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10970" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10970;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10970;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10970;641:154204;4295:57278;4295:53252">
                      27.11.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10970;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10970;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10970;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10970;641:154206;4295:57278;4295:53252">
                      14
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10970;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10970;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10970;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10970;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10970;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10970;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10970;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/header\/cell\/hover\/background,#e2ecfa)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10971" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10971;644:88503" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;644:88503;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <div className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" data-node-id="I12886:10971;644:88503;4295:57278;6475:25715" data-name="checkbox">
                      <div className="bg-[var(--checkbox\/checked\/background,#00599c)] border border-[var(--checkbox\/checked\/border\/color,#00599c)] border-solid relative rounded-[var(--checkbox\/border\/radius,4px)] shrink-0 size-[17.5px]" data-node-id="I12886:10971;644:88503;4295:57278;6475:25715;1844:36785" data-name="checkbox">
                        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center p-px relative size-full">
                          <div className="relative shrink-0 size-[12.25px]" data-node-id="I12886:10971;644:88503;4295:57278;6475:25715;1844:36786" data-name="check">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCheck} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10971;644:88504" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;644:88504;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis w-[1032px] whitespace-nowrap" data-node-id="I12886:10971;644:88504;4295:57278;4295:53252">
                      28.11.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10971;644:88505" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;644:88505;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10971;644:88505;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10971;644:88506" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;644:88506;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10971;644:88506;4295:57278;4295:53252">
                      9
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10971;644:88507" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;644:88507;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10971;644:88507;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10971;4908:237215" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;4908:237215;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10971;4908:237215;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10971;4410:218015" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10971;4410:218015;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10971;4410:218015;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10972" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10972;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10972;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10972;641:154204;4295:57278;4295:53252">
                      29.11.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10972;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10972;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10972;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10972;641:154206;4295:57278;4295:53252">
                      2
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10972;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10972;641:154207;4295:57278;4295:53252">
                      Не оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10972;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10972;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10972;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10972;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10972;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10973" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10973;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10973;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10973;641:154204;4295:57278;4295:53252">
                      30.11.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10973;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10973;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10973;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10973;641:154206;4295:57278;4295:53252">
                      3
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10973;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10973;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10973;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10973;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10973;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10973;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10973;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10974" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10974;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10974;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10974;641:154204;4295:57278;4295:53252">
                      01.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10974;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10974;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10974;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10974;641:154206;4295:57278;4295:53252">
                      91
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10974;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10974;641:154207;4295:57278;4295:53252">
                      Не оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10974;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10974;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10974;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10974;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10974;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/header\/cell\/hover\/background,#e2ecfa)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10975" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10975;644:88503" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;644:88503;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <div className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" data-node-id="I12886:10975;644:88503;4295:57278;6475:25715" data-name="checkbox">
                      <div className="bg-[var(--checkbox\/checked\/background,#00599c)] border border-[var(--checkbox\/checked\/border\/color,#00599c)] border-solid relative rounded-[var(--checkbox\/border\/radius,4px)] shrink-0 size-[17.5px]" data-node-id="I12886:10975;644:88503;4295:57278;6475:25715;1844:36785" data-name="checkbox">
                        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center p-px relative size-full">
                          <div className="relative shrink-0 size-[12.25px]" data-node-id="I12886:10975;644:88503;4295:57278;6475:25715;1844:36786" data-name="check">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCheck} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10975;644:88504" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;644:88504;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis w-[1032px] whitespace-nowrap" data-node-id="I12886:10975;644:88504;4295:57278;4295:53252">
                      02.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10975;644:88505" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;644:88505;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10975;644:88505;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10975;644:88506" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;644:88506;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10975;644:88506;4295:57278;4295:53252">
                      3
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10975;644:88507" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;644:88507;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10975;644:88507;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10975;4908:237215" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;4908:237215;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10975;4908:237215;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10975;4410:218015" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10975;4410:218015;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10975;4410:218015;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46.5px] items-center relative shrink-0 w-full" data-node-id="12886:10976" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10976;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10976;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10976;641:154204;4295:57278;4295:53252">
                      03.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10976;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10976;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10976;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10976;641:154206;4295:57278;4295:53252">
                      12
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10976;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10976;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10976;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10976;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10976;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10976;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10976;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10977" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10977;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10977;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10977;641:154204;4295:57278;4295:53252">
                      04.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10977;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10977;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10977;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10977;641:154206;4295:57278;4295:53252">
                      87
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10977;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10977;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10977;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10977;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10977;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10977;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10977;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46.5px] items-center relative shrink-0 w-full" data-node-id="12886:10978" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10978;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10978;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10978;641:154204;4295:57278;4295:53252">
                      05.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10978;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10978;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10978;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10978;641:154206;4295:57278;4295:53252">
                      19
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10978;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10978;641:154207;4295:57278;4295:53252">
                      Не оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10978;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10978;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10978;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10978;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10978;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10979" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10979;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10979;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10979;641:154204;4295:57278;4295:53252">
                      06.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10979;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10979;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10979;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10979;641:154206;4295:57278;4295:53252">
                      12
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10979;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10979;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10979;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10979;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10979;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10979;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10979;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10980" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10980;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10980;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10980;641:154204;4295:57278;4295:53252">
                      07.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10980;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10980;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10980;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10980;641:154206;4295:57278;4295:53252">
                      34
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10980;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10980;641:154207;4295:57278;4295:53252">
                      Не оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10980;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10980;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10980;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10980;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10980;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46.5px] items-center relative shrink-0 w-full" data-node-id="12886:10981" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10981;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10981;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10981;641:154204;4295:57278;4295:53252">
                      08.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10981;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10981;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10981;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10981;641:154206;4295:57278;4295:53252">
                      3
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10981;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10981;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10981;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10981;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10981;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10981;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10981;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46.5px] items-center relative shrink-0 w-full" data-node-id="12886:10982" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10982;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10982;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10982;641:154204;4295:57278;4295:53252">
                      09.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10982;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10982;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10982;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10982;641:154206;4295:57278;4295:53252">
                      12
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10982;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10982;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10982;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10982;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10982;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10982;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10982;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46px] items-center relative shrink-0 w-full" data-node-id="12886:10983" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10983;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10983;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10983;641:154204;4295:57278;4295:53252">
                      10.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10983;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10983;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10983;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10983;641:154206;4295:57278;4295:53252">
                      42
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10983;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10983;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10983;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10983;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10983;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10983;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10983;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex h-[46.5px] items-center relative shrink-0 w-full" data-node-id="12886:10984" data-name="ячейка-таблица-заявки">
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0" data-node-id="I12886:10984;641:154203" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;641:154203;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <Checkbox className="content-stretch flex gap-[7px] items-center relative rounded-[6px] shrink-0" showLabel={false} />
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10984;641:154204" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;641:154204;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10984;641:154204;4295:57278;4295:53252">
                      11.12.2024
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10984;641:154205" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;641:154205;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10984;641:154205;4295:57278;4295:53252">
                      1234-56789
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10984;641:154206" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;641:154206;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10984;641:154206;4295:57278;4295:53252">
                      56
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10984;641:154207" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;641:154207;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10984;641:154207;4295:57278;4295:53252">
                      Оплачено
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col h-[46px] items-start justify-center min-w-px pb-[15px] pt-[14px] px-[14px] relative" data-node-id="I12886:10984;4908:235618" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;4908:235618;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic overflow-hidden relative text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:10984;4908:235618;4295:57278;4295:53252">{`ЗАО "ИНВЕСТ"`}</p>
                  </div>
                </div>
              </div>
              <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col h-[46px] items-start justify-center pb-[15px] pt-[14px] px-[14px] relative shrink-0 w-[194px]" data-node-id="I12886:10984;4410:217713" data-name="datatable-body-cell">
                <div className="relative shrink-0 w-full" data-node-id="I12886:10984;4410:217713;4295:57278" data-name="datatable-content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex gap-[8px] h-[16px] items-center relative shrink-0 w-full" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844" data-name="progresspill">
                      <div className="content-stretch flex flex-[1_0_0] h-[16px] items-center min-w-px relative" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844;9205:427" data-name="Value">
                        <div className="bg-[var(--progresspill\/background\/100,#a1cd9e)] h-[7px] relative rounded-bl-[3px] rounded-tl-[3px] shrink-0 w-[24px]" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844;9205:428" data-name="value" />
                        <div className="bg-[var(--subcontent\/color,#4e6ba5)] flex-[1_0_0] h-[7px] min-w-px relative" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844;9205:429" data-name="background" />
                        <div className="bg-[var(--progressbar\/background,#e8eff5)] flex-[1_0_0] h-[7px] min-w-px relative rounded-br-[3px] rounded-tr-[3px]" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844;9205:431" data-name="background" />
                      </div>
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] h-[13.319px] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] w-[26.635px]" data-node-id="I12886:10984;4410:217713;4295:57278;8351:190844;9205:432">
                        45%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex h-[67px] items-center justify-between pb-[20px] pt-[12px] relative shrink-0 w-full" data-node-id="12886:10985" data-name="table botton">
          <div className="content-stretch flex h-[35px] items-center justify-center relative shrink-0" data-node-id="I12886:10985;627:95800">
            <div className="[word-break:break-word] flex flex-col font-['Inter:Regular'] font-[var(--weight\/bold,400)] justify-center leading-[0] not-italic relative shrink-0 text-[0px] text-[color:var(--text\/color,#163146)] whitespace-nowrap" data-node-id="I12886:10985;627:95801">
              <p>
                <span className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[18px] not-italic text-[11.662px]">Всего</span>
                <span className="leading-[18px] text-[13px]">{` `}</span>
                <span className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[18px] not-italic text-[11.662px]">450</span>
                <span className="leading-[18px] text-[13px]">{` `}</span>
                <span className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[18px] not-italic text-[11.662px]">заявок</span>
              </p>
            </div>
          </div>
          <div className="bg-[var(--rostestdark\/100,#e2ecfa)] border border-[var(--rostest-main\/300,#75acde)] border-solid content-stretch flex items-center justify-between px-[10.5px] py-[7px] relative rounded-[var(--menubar\/border\/radius,6px)] shrink-0 w-[572px]" data-node-id="I12886:10985;627:95965" data-name="menubar">
            <div className="content-stretch flex gap-[7px] h-[32px] items-center relative shrink-0" data-node-id="I12886:10985;627:95965;627:95854">
              <div className="content-stretch flex gap-[var(--menubar\/item\/gap,7px)] items-center px-[10.5px] py-[7px] relative rounded-[var(--menubar\/base\/item\/border\/radius,6px)] shrink-0" data-node-id="I12886:10985;627:95965;627:95855" data-name="_menubar-item">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[11.662px] text-[color:var(--rostest-main\/500,#337ab2)] whitespace-nowrap" data-node-id="I12886:10985;627:95965;627:95855;6598:26479">
                  Выбрано 2
                </p>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="I12886:10985;627:95965;1304:123260" data-name="menu button/sozdat MO">
                <div className="bg-[var(--button\/primary\/color,white)] content-stretch flex gap-[var(--button\/gap,7px)] h-[33px] items-center justify-center px-[var(--button\/padding\/x,10.5px)] py-[var(--button\/padding\/y,8px)] relative rounded-[var(--button\/border\/radius,6px)] shrink-0" data-node-id="I12886:10985;627:95965;1304:123260;1304:122719" data-name="button">
                  <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95965;1304:123260;1304:122719;4452:51703" data-name="check">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFile} />
                  </div>
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--button\/text\/plain\/color,#163146)] text-[length:var(--size\/m,14px)] whitespace-nowrap" data-node-id="I12886:10985;627:95965;1304:123260;1304:122719;4452:51704">
                    Создать документ о МО
                  </p>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="I12886:10985;627:95965;1304:124216" data-name="menu button/complete-in-arm">
                <div className="bg-[var(--button\/primary\/color,white)] content-stretch flex gap-[var(--button\/gap,7px)] h-[33px] items-center justify-center px-[var(--button\/padding\/x,10.5px)] py-[var(--button\/padding\/y,8px)] relative rounded-[var(--button\/border\/radius,6px)] shrink-0" data-node-id="I12886:10985;627:95965;1304:124216;4115:215697" data-name="button">
                  <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95965;1304:124216;4115:215697;4452:51703" data-name="check">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDesktop} />
                  </div>
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--button\/text\/plain\/color,#163146)] text-[length:var(--size\/m,14px)] whitespace-nowrap" data-node-id="I12886:10985;627:95965;1304:124216;4115:215697;4452:51704">
                    Выполнить в АРМ
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-row items-center self-stretch" data-node-id="I12886:10985;627:95965;627:95857">
              <div className="content-stretch flex h-full items-center justify-center px-[10.5px] py-[var(--button\/padding\/y,8px)] relative rounded-[var(--menubar\/base\/item\/border\/radius,6px)] shrink-0" data-name="button">
                <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95965;627:95857;11:2307" data-name="check">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTimes} />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-[var(--paginator\/background,white)] content-stretch flex gap-[var(--paginator\/gap,3.5px)] items-center justify-center py-[6px] relative rounded-[var(--paginator\/border\/radius,6px)] shrink-0" data-node-id="I12886:10985;627:95803" data-name="paginator">
            <div className="bg-[var(--paginator\/nav\/button\/background,rgba(0,0,0,0))] content-stretch flex items-center justify-center p-[14px] relative rounded-[var(--select\/border\/radius,6px)] shrink-0 size-[35px]" data-node-id="I12886:10985;627:95803;7967:179514" data-name="_paginator-navbutton">
              <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95803;7967:179514;394:18695" data-name="angle-right">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAngleLeft} />
              </div>
            </div>
            <div className="bg-[var(--paginator\/nav\/button\/background,rgba(0,0,0,0))] content-stretch flex items-center justify-center p-[14px] relative rounded-[var(--select\/border\/radius,6px)] shrink-0 size-[35px]" data-node-id="I12886:10985;627:95803;7967:179520" data-name="_paginator-navbutton">
              <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95803;7967:179520;394:18695" data-name="angle-right">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAngleRight} />
              </div>
            </div>
            <div className="flex flex-row items-center self-stretch" data-node-id="I12886:10985;627:95803;7967:179522">
              <div className="content-stretch flex h-full items-start pl-[14px] relative shrink-0" data-name="select">
                <div className="content-stretch flex flex-col gap-[7px] h-full items-start justify-center relative shrink-0" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139" data-name="_select-input">
                  <div className="bg-[var(--select\/background,white)] border border-[var(--select\/border\/color,#cbd9ea)] border-solid content-stretch flex flex-[1_0_0] items-center min-h-px p-px relative rounded-[var(--select\/border\/radius,6px)]" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7755" data-name="input">
                    <div className="relative shrink-0" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7756" data-name="content">
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center pl-[var(--select\/padding\/x,10.5px)] py-[var(--select\/padding\/y,8px)] relative size-full">
                        <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7757" data-name="_select-input-content">
                          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[14px] text-[color:var(--select\/placeholder\/color,#6d88bd)] whitespace-nowrap" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7757;6220:9120">
                            20
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="h-full relative rounded-br-[var(--select\/border\/radius,6px)] rounded-tr-[var(--select\/border\/radius,6px)] shrink-0 w-[35px]" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7758" data-name="dropdown">
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
                        <div className="relative shrink-0 size-[14px]" data-node-id="I12886:10985;627:95803;7967:179522;6195:16139;6195:7759" data-name="chevron-down">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronDown} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex h-[96px] items-center left-[68px] overflow-clip px-[20px] py-[19px] right-0 top-0" data-node-id="12886:10986" data-name="main header panel">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-start min-w-px relative" data-node-id="I12886:10986;630:96190" data-name="head">
          <div className="content-stretch flex gap-[12px] h-[28px] items-center relative shrink-0 w-full" data-node-id="I12886:10986;630:96149" data-name="Headquarter primary">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xl,24.192px)] whitespace-nowrap" data-node-id="I12886:10986;630:96150">
              Заявки
            </p>
          </div>
        </div>
      </div>
      <div className="absolute bg-[var(--branding\/base-background,white)] border-[var(--datatable\/base\/border\/color,#e8eff5)] border-r border-solid bottom-0 left-0 top-0 w-[68px]" data-node-id="12886:13593" data-name="AsideHeaderMenu">
        <div className="-translate-x-1/2 absolute content-stretch flex flex-col items-start left-1/2 top-[8px]" data-node-id="12886:13595" data-name="Top and middle parts">
          <div className="h-[8px] relative shrink-0 w-full" data-node-id="12886:13596" data-name=".Navigation-info" />
          <div className="bg-[var(--menu\/background,white)] content-stretch flex flex-col items-start relative shrink-0" data-node-id="12886:13599" data-name="side-menu">
            <div className="content-stretch flex flex-col gap-[var(--menu\/list\/gap,2px)] items-start py-[3.5px] relative shrink-0" data-node-id="I12886:13599;7906:4581" data-name="list">
              <div className="bg-[var(--menu\/item\/focus\/background,#e2ecfa)] content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4583" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4583;7864:22093" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLeftIcon} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4586" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4586;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDisk} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4587" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4587;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgWritelist} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4593" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4593;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAutomatization} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4600" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4600;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInfolist} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4607" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4607;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCatalog} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7906:4617" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7906:4617;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUsers} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:13599;7919:25227" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:13599;7919:25227;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLeftIcon1} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[7px] h-[90px] left-[11px] overflow-clip right-[10px]" data-node-id="12886:13610" data-name=".Navigation bottom part" />
        <div className="absolute bg-[var(--content\/border\/color,#e8eff5)] bottom-0 right-[-1px] top-0 w-px" data-node-id="12886:13612" data-name="Thing that made shadow" />
        <div className="absolute bg-[rgba(255,255,255,0)] h-[85px] left-0 right-[-10px] top-0" data-node-id="12886:13614" data-name="hover zone" />
      </div>
      <ScrollpanelBar className="absolute bg-[var(--scrollpanel\/bar\/background,#e2ecfa)] h-[100px] left-[1409px] rounded-[var(--scrollpanel\/bar\/border\/radius,4px)] top-[188px] w-[4px]" />
    </div>
  );
}
