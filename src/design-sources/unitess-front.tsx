const imgChevronRight = "https://www.figma.com/api/mcp/asset/af7f5f5c-ee4d-425d-94ff-1b61c1ce3a82.svg";
const imgLeftIcon = "https://www.figma.com/api/mcp/asset/770f3ee0-d46d-4998-9aa7-7c82129ab453.svg";
const imgDisk = "https://www.figma.com/api/mcp/asset/6e3459d2-99de-4be4-b826-ee8658579b77.svg";
const imgWritelist = "https://www.figma.com/api/mcp/asset/0a5a6991-cc2a-4880-9785-c70ceaeb9f80.svg";
const imgAutomatization = "https://www.figma.com/api/mcp/asset/b34a3ba5-67ea-4b8c-9fd6-d8930fa92429.svg";
const imgInfolist = "https://www.figma.com/api/mcp/asset/9ef893fd-0d50-4b05-873a-9bb1b23daa40.svg";
const imgCatalog = "https://www.figma.com/api/mcp/asset/0663cf97-504c-4e7e-9abf-d8fea604eb54.svg";
const imgUsers = "https://www.figma.com/api/mcp/asset/895b5dcd-4e44-4e7e-b169-ca855914ea57.svg";
const imgLeftIcon1 = "https://www.figma.com/api/mcp/asset/7596e192-8dba-480c-94a4-4205c16d9a20.svg";
const imgChevronDown = "https://www.figma.com/api/mcp/asset/4fa1956b-9d2c-4d44-a875-1f2981003b07.svg";
const imgArrowUpRightAndArrowDownLeftFromCenter = "https://www.figma.com/api/mcp/asset/413030ba-7e0c-4ebb-8b99-60ea74350203.svg";
const imgGroup2607 = "https://www.figma.com/api/mcp/asset/dac27a2c-520b-45d0-9d39-baed3c90e543.svg";
const imgRectangle161125373 = "https://www.figma.com/api/mcp/asset/ca34e972-a872-4217-af07-4327b89cf84a.svg";
const imgGroup2411 = "https://www.figma.com/api/mcp/asset/ab625180-3039-4829-aca1-fef0b1986f87.svg";
const imgGroup2606 = "https://www.figma.com/api/mcp/asset/5f4e975c-5bea-4a64-b58b-c14894bae567.svg";

type ToggleswitchProps = {
  className?: string;
  checked?: boolean;
  disabled?: "False";
  focus?: "False";
  invalid?: "False";
  state?: "Idle";
};

function Toggleswitch({ className, checked = false, disabled = "False", focus = "False", invalid = "False", state = "Idle" }: ToggleswitchProps) {
  return (
    <div className={className || "bg-[var(--toggleswitch\\/background,#b2c6e9)] border border-[var(--toggleswitch\\/border\\/color,rgba(0,0,0,0))] border-solid content-stretch flex flex-col h-[var(--toggleswitch\\/height,21px)] items-start justify-center pl-[var(--toggleswitch\\/gap,3.5px)] relative rounded-[var(--toggleswitch\\/border\\/radius,30px)] w-[var(--toggleswitch\\/width,35px)]"} data-node-id="12886:136">
      <div className="bg-[var(--toggleswitch\/handle\/background,white)] relative rounded-[var(--toggleswitch\/handle\/border\/radius,7px)] shrink-0 size-[14px]" data-node-id="12886:137" data-name="handle" />
    </div>
  );
}

export default function Component810() {
  return (
    <div className="bg-white overflow-clip relative rounded-[10px] size-full" data-node-id="12886:12808" data-name="8.1.0 Дашборд / Финансы / Статичный (все лаборатории)">
      <div className="absolute content-stretch flex h-[66px] items-start left-[-1386px] overflow-clip px-[20px] py-[19px] right-[1656px] top-[181px]" data-node-id="12886:12813" data-name="main header panel">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-start min-w-px relative" data-node-id="I12886:12813;630:96190" data-name="head">
          <div className="content-stretch flex gap-[12px] h-[28px] items-center relative shrink-0 w-full" data-node-id="I12886:12813;630:96149" data-name="Headquarter primary">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xl,24.192px)] whitespace-nowrap" data-node-id="I12886:12813;630:96150">
              Методики
            </p>
          </div>
          <div className="content-stretch flex gap-[var(--breadcrumb\/gap,7px)] h-[14px] items-center relative rounded-[6px] shrink-0" data-node-id="I12886:12813;630:96070" data-name="breadcrumb">
            <div className="content-stretch flex gap-[var(--breadcrumb\/item\/gap,7px)] items-center relative shrink-0" data-node-id="I12886:12813;630:96070;6115:29128" data-name="_breadcrumb-item">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--breadcrumb\/item\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12813;630:96070;6115:29128;6115:29097">
                Автоматизация
              </p>
            </div>
            <div className="relative shrink-0 size-[14px]" data-node-id="I12886:12813;630:96070;2124:39295" data-name="chevron-right">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronRight} />
            </div>
            <div className="content-stretch flex gap-[var(--breadcrumb\/item\/gap,7px)] items-center relative shrink-0" data-node-id="I12886:12813;630:96070;6115:29190" data-name="_breadcrumb-item">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--breadcrumb\/item\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12813;630:96070;6115:29190;6115:29097">
                Методики
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[16px] h-[35px] items-center justify-end relative shrink-0 w-[221px]" data-node-id="I12886:12813;630:82073" data-name="Func top" />
      </div>
      <div className="absolute bg-[var(--branding\/base-background,white)] border-[var(--datatable\/base\/border\/color,#e8eff5)] border-r border-solid bottom-0 left-0 top-0 w-[68px]" data-node-id="12886:14377" data-name="AsideHeaderMenu">
        <div className="-translate-x-1/2 absolute content-stretch flex flex-col items-start left-1/2 top-[8px]" data-node-id="12886:14378" data-name="Top and middle parts">
          <div className="h-[8px] relative shrink-0 w-full" data-node-id="12886:14379" data-name=".Navigation-info" />
          <div className="bg-[var(--menu\/background,white)] content-stretch flex flex-col items-start relative shrink-0" data-node-id="12886:14380" data-name="side-menu">
            <div className="content-stretch flex flex-col gap-[var(--menu\/list\/gap,2px)] items-start py-[3.5px] relative shrink-0" data-node-id="I12886:14380;7906:4581" data-name="list">
              <div className="bg-[var(--menu\/item\/focus\/background,#e2ecfa)] content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4583" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4583;7864:22093" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLeftIcon} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4586" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4586;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDisk} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4587" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4587;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgWritelist} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4593" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4593;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAutomatization} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4600" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4600;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInfolist} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4607" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4607;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCatalog} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7906:4617" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7906:4617;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUsers} />
                </div>
              </div>
              <div className="content-stretch flex gap-[var(--menu\/item\/gap,10px)] items-center px-[10.5px] py-[10px] relative rounded-[var(--menu\/item\/border\/radius,4px)] shrink-0 w-[245px]" data-node-id="I12886:14380;7919:25227" data-name="_menu-item">
                <div className="relative shrink-0 size-[20px]" data-node-id="I12886:14380;7919:25227;452:28239" data-name="Left Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLeftIcon1} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-[7px] h-[90px] left-[11px] overflow-clip right-[10px]" data-node-id="12886:14391" data-name=".Navigation bottom part" />
        <div className="absolute bg-[var(--content\/border\/color,#e8eff5)] bottom-0 right-[-1px] top-0 w-px" data-node-id="12886:14393" data-name="Thing that made shadow" />
        <div className="absolute bg-[rgba(255,255,255,0)] h-[85px] left-0 right-[-10px] top-0" data-node-id="12886:14395" data-name="hover zone" />
      </div>
      <div className="absolute content-stretch flex items-start left-[68px] overflow-clip px-[20px] py-[19px] right-0 top-0" data-node-id="12886:12815" data-name="main header panel">
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="12886:12816" data-name="head">
          <div className="content-stretch flex h-[28px] items-center relative shrink-0 w-full" data-node-id="12886:12817" data-name="Headquarter primary">
            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xl,24.192px)]" data-node-id="12886:12818">
              Дашборд
            </p>
          </div>
        </div>
        <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="12886:12820">
          <div className="content-stretch flex flex-col h-[30px] isolate items-start justify-end relative shrink-0 w-[134px]" data-node-id="12886:12821" data-name="inputtext">
            <div className="content-stretch flex flex-col items-start mb-[-5.25px] pl-[var(--floatlabel\/position\/x,10.5px)] pt-[4px] relative shrink-0 z-[2]" data-node-id="12886:12822" data-name="label">
              <div className="bg-[var(--form\/field\/background,white)] content-stretch flex flex-col items-start px-[1.75px] relative rounded-[var(--floatlabel\/on\/border\/radius,2px)] shrink-0" data-node-id="12886:12823" data-name="on">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--floatlabel\/active\/font\/weight,400)] leading-[var(--floatlabel\/active\/font\/size,10.5px)] not-italic relative shrink-0 text-[color:var(--floatlabel\/focus\/color,#6d88bd)] text-[length:var(--floatlabel\/active\/font\/size,10.5px)] whitespace-nowrap" data-node-id="12886:12824">
                  Лаборатория
                </p>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[7px] h-[30px] items-start relative shrink-0 w-full z-[1]" data-node-id="12886:12825" data-name="row">
              <div className="bg-[var(--inputtext\/background,white)] border border-[var(--inputnumber\/button\/border\/color,#cbd9ea)] border-solid content-stretch flex gap-[8.75px] h-[30px] items-center overflow-clip px-[var(--inputtext\/sm\/padding\/x,9.75px)] py-[var(--inputtext\/sm\/padding\/y,6.25px)] relative rounded-[var(--inputtext\/border\/radius,6px)] shrink-0 w-full" data-node-id="12886:12826" data-name="input">
                <div className="flex-[1_0_0] min-w-px relative" data-node-id="12886:12828" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                    <div className="content-stretch flex items-start overflow-clip relative shrink-0 w-full" data-node-id="12886:12829" data-name="_inputtext-content">
                      <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[normal] min-w-px not-italic relative text-[color:var(--inputtext\/color,#163146)] text-[length:var(--inputtext\/sm\/font\/size,12.25px)]" data-node-id="I12886:12829;4275:52982">
                        Все
                      </p>
                    </div>
                  </div>
                </div>
                <div className="relative shrink-0 size-[12.25px]" data-node-id="12886:12830" data-name="chevron-down">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChevronDown} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-start relative rounded-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12832" data-name="selectbutton">
            <div className="bg-[var(--togglebutton\/checked\/background,#e2ecfa)] border border-[var(--togglebutton\/checked\/border\/color,#e2ecfa)] border-solid content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center px-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative rounded-bl-[var(--selectbutton\/border\/radius,6px)] rounded-tl-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12833" data-name="togglebutton">
              <div className="bg-[var(--togglebutton\/content\/checked\/background,white)] relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12833;6255:33932" data-name="content">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/checked\/color,#0c1f2a)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12833;4283:47172">
                    Все
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border border-[var(--togglebutton\/border\/color,#e2ecfa)] border-solid content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center px-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12834" data-name="togglebutton">
              <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12834;6255:33714" data-name="content">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12834;4283:46984">
                    Выездные
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative rounded-br-[var(--selectbutton\/border\/radius,6px)] rounded-tr-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12835" data-name="togglebutton">
              <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12835;6255:33714" data-name="content">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12835;4283:46984">
                    Внутренние
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-node-id="12886:12836" data-name="right">
            <div className="content-stretch flex items-start relative rounded-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12837" data-name="selectbutton">
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border border-[var(--togglebutton\/border\/color,#e2ecfa)] border-solid content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center px-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative rounded-bl-[var(--selectbutton\/border\/radius,6px)] rounded-tl-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12838" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12838;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12838;4283:46984">
                      2 Года
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12839" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12839;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12839;4283:46984">
                      Год
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12840" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12840;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12840;4283:46984">
                      Квартал
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/checked\/background,#e2ecfa)] border-[var(--togglebutton\/checked\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12841" data-name="togglebutton">
                <div className="bg-[var(--togglebutton\/content\/checked\/background,white)] relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12841;6255:33932" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/checked\/color,#0c1f2a)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12841;4283:47172">
                      Месяц
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12842" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12842;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12842;4283:46984">
                      Неделя
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative shrink-0" data-node-id="12886:12843" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12843;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12843;4283:46984">
                      Сутки
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--togglebutton\/background,#e2ecfa)] border-[var(--togglebutton\/border\/color,#e2ecfa)] border-b border-r border-solid border-t content-stretch flex gap-[var(--togglebutton\/gap,7px)] items-center justify-center pl-[var(--togglebutton\/figma\/padding\/x,3.5px)] pr-[var(--togglebutton\/figma\/padding\/x,4.5px)] py-[var(--togglebutton\/figma\/padding\/y,4.5px)] relative rounded-br-[var(--selectbutton\/border\/radius,6px)] rounded-tr-[var(--selectbutton\/border\/radius,6px)] shrink-0" data-node-id="12886:12844" data-name="togglebutton">
                <div className="relative rounded-[var(--togglebutton\/border\/radius,6px)] shrink-0" data-node-id="I12886:12844;6255:33714" data-name="content">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-center justify-center px-[var(--togglebutton\/figma\/content\/padding\/x,10.5px)] py-[var(--togglebutton\/figma\/content\/padding\/y,3.5px)] relative size-full">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--togglebutton\/color,#4e6ba5)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12844;4283:46984">
                      Период
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[2px] items-start justify-center leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:12845" data-name="date">
              <p className="font-['Inter:Regular'] font-[var(--weight\/regular,400)] relative shrink-0" data-node-id="12886:12846">
                Текущий период:
              </p>
              <p className="font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] relative shrink-0" data-node-id="12886:12847">
                20.04.2025 - 20.05.2025
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col gap-[12px] inset-[68px_20px_0_88px] items-start pb-[20px]" data-node-id="12886:12848" data-name="body">
        <div className="border-[var(--tabs\/tablist\/border\/color,#e8eff5)] border-b border-solid content-stretch flex gap-[10px] items-center relative shrink-0 w-full" data-node-id="12886:12849" data-name="tabs head">
          <div className="content-stretch flex flex-[1_0_0] flex-col isolate items-start min-w-px relative" data-node-id="12886:12850" data-name="tabs">
            <div className="bg-[var(--tabs\/tablist\/background,white)] border-[var(--tabs\/tablist\/border\/color,#e8eff5)] border-b border-solid content-stretch flex items-end relative shrink-0 w-full z-[2]" data-node-id="I12886:12850;320:12280" data-name="tablist">
              <button className="bg-[var(--tabs\/tab\/active\/background,rgba(0,0,0,0))] border-[var(--tabs\/tab\/active\/border\/color,#00599c)] border-b border-solid content-stretch cursor-pointer flex gap-[var(--tabs\/tab\/gap,7px)] h-[50px] items-center pb-[15px] pt-[14px] px-[15.75px] relative shrink-0" data-node-id="I12886:12850;320:12270" data-name="tabs-tab">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tabs\/tab\/active\/color,#00599c)] text-[length:var(--size\/xm,16.8px)] text-left whitespace-nowrap" data-node-id="I12886:12850;320:12270;8403:5554">
                  Финансы
                </p>
              </button>
              <div className="flex flex-row items-end self-stretch" data-node-id="I12886:12850;320:12281">
                <div className="bg-[var(--tabs\/tab\/hover\/background,rgba(0,0,0,0))] border-[var(--tabs\/tab\/border\/color,#e8eff5)] border-b border-solid content-stretch flex gap-[var(--tabs\/tab\/gap,7px)] h-full items-center overflow-clip pb-[15px] pt-[14px] px-[15.75px] relative shrink-0" data-name="tabs-tab">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tabs\/tab\/hover\/color,#6d88bd)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="I12886:12850;320:12281;8403:5548">
                    Заявки и СИ
                  </p>
                  <div className="bg-[var(--tag\/danger\/color,#b91c1c)] relative rounded-[var(--tag\/rounded\/border\/radius,12px)] shrink-0" data-node-id="I12886:12850;320:12281;8813:32326" data-name="tag">
                    <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[var(--tag\/gap,3.5px)] items-center px-[7px] py-[3.5px] relative size-full">
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tag\/danger\/background,#fee2e2)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12850;320:12281;8813:32326;8813:15248">
                        5
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-row items-end self-stretch" data-node-id="I12886:12850;320:12286">
                <div className="bg-[var(--tabs\/tab\/hover\/background,rgba(0,0,0,0))] border-[var(--tabs\/tab\/border\/color,#e8eff5)] border-b border-solid content-stretch flex gap-[var(--tabs\/tab\/gap,7px)] h-full items-center overflow-clip pb-[15px] pt-[14px] px-[15.75px] relative shrink-0" data-name="tabs-tab">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tabs\/tab\/hover\/color,#6d88bd)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="I12886:12850;320:12286;8403:5548">
                    Оборудование
                  </p>
                </div>
              </div>
              <div className="bg-[var(--tabs\/tab\/hover\/background,rgba(0,0,0,0))] border-[var(--tabs\/tab\/border\/color,#e8eff5)] border-b border-solid content-stretch flex gap-[var(--tabs\/tab\/gap,7px)] h-[46px] items-center overflow-clip pb-[15px] pt-[14px] px-[15.75px] relative shrink-0" data-node-id="I12886:12850;322:12486" data-name="tabs-tab">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tabs\/tab\/hover\/color,#6d88bd)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="I12886:12850;322:12486;8403:5548">
                  АРМ
                </p>
              </div>
              <div className="bg-[var(--tabs\/tab\/hover\/background,rgba(0,0,0,0))] border-[var(--tabs\/tab\/border\/color,#e8eff5)] border-b border-solid content-stretch flex gap-[var(--tabs\/tab\/gap,7px)] h-[46px] items-center overflow-clip pb-[15px] pt-[14px] px-[15.75px] relative shrink-0" data-node-id="I12886:12850;8466:4293" data-name="tabs-tab">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tabs\/tab\/hover\/color,#6d88bd)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="I12886:12850;8466:4293;8403:5548">
                  Сотрудники
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-h-px relative w-full" data-node-id="12886:12852" data-name="right part">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px relative w-full" data-node-id="12886:12853" data-name="charts">
            <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-start min-h-px relative w-full" data-node-id="12886:12854" data-name="1st lane">
              <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px relative" data-node-id="12886:12855" data-name="Chart">
                <div className="bg-white border border-[var(--content\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[24px] relative rounded-[4px] w-full" data-node-id="12886:12856">
                  <div className="content-stretch flex flex-col items-start justify-center pb-[6px] relative shrink-0 w-full" data-node-id="12886:12857" data-name="Header">
                    <div className="bg-white content-stretch flex h-[24px] items-center justify-between relative shrink-0 w-full" data-node-id="12886:12858" data-name="1st line">
                      <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="12886:12859" data-name="CHART TITLE">
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="12886:12860">
                          Все
                        </p>
                        <div className="relative shrink-0 size-[12px]" data-node-id="12886:12861" data-name="arrow-up-right-and-arrow-down-left-from-center">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRightAndArrowDownLeftFromCenter} />
                        </div>
                      </div>
                      <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="12886:12862" data-name="toggle">
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--floatlabel\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="12886:12863">
                          Группировать
                        </p>
                        <Toggleswitch className="bg-[var(--toggleswitch\/background,#b2c6e9)] border border-[var(--toggleswitch\/border\/color,rgba(0,0,0,0))] border-solid content-stretch flex flex-col h-[21px] items-start justify-center pl-[var(--toggleswitch\/gap,3.5px)] relative rounded-[var(--toggleswitch\/border\/radius,30px)] shrink-0 w-[35px]" />
                      </div>
                    </div>
                    <div className="content-stretch flex h-[28px] items-center justify-between relative shrink-0 w-full" data-node-id="12886:12865" data-name="Main Value">
                      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xl,24.192px)] whitespace-nowrap" data-node-id="12886:12866">
                        587 654 321,50₽
                      </p>
                      <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="12886:12867">
                        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--green\/500,#22c55e)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="12886:12868">
                          +73 401 103,77₽
                        </p>
                        <div className="bg-[var(--tag\/success\/background,#dcfce7)] content-stretch flex gap-[var(--tag\/gap,3.5px)] items-center px-[7px] py-[3.5px] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0" data-node-id="12886:12869" data-name="tag">
                          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--tag\/success\/color,#15803d)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="I12886:12869;4272:48338">
                            15.2%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative w-full" data-node-id="12886:12870" data-name="New Chartist">
                    <div className="bg-white content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px overflow-clip relative w-full" data-node-id="12886:12871" data-name="Chart + Timeline + Value">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Inter:Regular'] font-[var(--weight\/regular,400)] h-full items-start justify-between leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)]" data-node-id="12886:12872">
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:12873">
                          150
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:12874">
                          100
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:12875">
                          50
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:12876">
                          0
                        </p>
                      </div>
                      <div className="bg-white content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative" data-node-id="12886:12877" data-name="Chart + Timeline">
                        <div className="flex-[1_0_0] min-h-px relative w-full" data-node-id="12886:12878">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2607} />
                        </div>
                        <div className="content-stretch flex gap-[21px] items-center relative shrink-0 w-full" data-node-id="12886:12937" data-name="Timeline">
                          <div className="h-[12px] relative shrink-0 w-[46px]" data-node-id="12886:12938" />
                          <div className="content-stretch flex items-center justify-center relative shrink-0 w-[81.5px]" data-node-id="12886:12939">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:12940">
                              20.04.2025
                            </p>
                          </div>
                          <div className="content-stretch flex items-center justify-center relative shrink-0 w-[81.5px]" data-node-id="12886:12941">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:12942">
                              31.04.2025
                            </p>
                          </div>
                          <div className="content-stretch flex items-center justify-center relative shrink-0 w-[81.5px]" data-node-id="12886:12943">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:12944">
                              04.05.2025
                            </p>
                          </div>
                          <div className="content-stretch flex items-center justify-center relative shrink-0 w-[81.5px]" data-node-id="12886:12945">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:12946">
                              15.05.2025
                            </p>
                          </div>
                          <div className="content-stretch flex items-center justify-center relative shrink-0 w-[81.5px]" data-node-id="12886:12947">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:12948">
                              20.05.2025
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px relative" data-node-id="12886:12949" data-name="Chart">
                <div className="bg-white border border-[var(--content\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[24px] relative rounded-[4px] w-full" data-node-id="12886:12950">
                  <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" data-node-id="12886:12951">
                    <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:12952">
                      <p className="font-['Inter:Regular'] font-[var(--weight\/regular,400)] relative shrink-0" data-node-id="12886:12953">
                        Предыдущий период:
                      </p>
                      <p className="font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] relative shrink-0" data-node-id="12886:12954">
                        01.01.2025 - 20.05.2025
                      </p>
                    </div>
                    <div className="bg-[rgba(255,255,255,0)] content-stretch flex gap-[4px] items-center overflow-clip py-px relative shrink-0" data-node-id="12886:12955" data-name="Data Content">
                      <div className="bg-[rgba(255,255,255,0)] overflow-clip relative shrink-0 size-[16px]" data-node-id="12886:12956" data-name="Intetity Color Circle">
                        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#99afd3] left-1/2 rounded-[3px] size-[12px] top-1/2" data-node-id="12886:12957" />
                      </div>
                      <div className="content-stretch flex items-center relative shrink-0" data-node-id="12886:12958" data-name>
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[length:var(--size\/s,11.662px)] text-black whitespace-nowrap" data-node-id="12886:12959">
                          Предыдущий период
                        </p>
                      </div>
                    </div>
                    <div className="bg-[rgba(255,255,255,0)] content-stretch flex gap-[4px] items-center overflow-clip py-px relative shrink-0" data-node-id="12886:12960" data-name="Data Content">
                      <div className="bg-[rgba(255,255,255,0)] overflow-clip relative shrink-0 size-[16px]" data-node-id="12886:12961" data-name="Intetity Color Circle">
                        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#229ac5] left-1/2 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[12px_12px] rounded-[3px] size-[12px] top-1/2" data-node-id="12886:12963" style={{ maskImage: `url("${imgRectangle161125373}")` }} />
                        <div className="-translate-x-1/2 -translate-y-1/2 absolute flex items-center justify-center left-[calc(50%+4.48px)] size-[20.191px] top-[calc(50%+4.03px)]" data-node-id="12886:12964">
                          <div className="-rotate-45 flex-none">
                            <div className="bg-[#7782ff] h-[12px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-0.382px_0.066px] mask-size-[12px_12px] relative w-[16.555px]" style={{ maskImage: `url("${imgRectangle161125373}")` }} />
                          </div>
                        </div>
                      </div>
                      <div className="content-stretch flex items-center relative shrink-0" data-node-id="12886:12965" data-name>
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[length:var(--size\/s,11.662px)] text-black whitespace-nowrap" data-node-id="12886:12966">{`Текущий период `}</p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] gap-[10px] items-start min-h-px relative w-full" data-node-id="12886:12967">
                    <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-center justify-end min-w-px py-[12px] relative" data-node-id="12886:12968" data-name="chart">
                      <div className="content-stretch flex flex-col gap-[12px] items-center relative shrink-0" data-node-id="12886:12969">
                        <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="12886:12970">
                          <div className="content-stretch flex items-end relative shrink-0 w-[153px]" data-node-id="12886:12971">
                            <div className="bg-[#99afd3] flex-[1_0_0] h-[75px] min-w-px relative" data-node-id="12886:12972" />
                            <div className="bg-[#229ac5] flex-[1_0_0] h-[99px] min-w-px relative" data-node-id="12886:12973" />
                          </div>
                          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:12974">
                            Финансы
                          </p>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="12886:12975">
                          <div className="content-stretch flex h-[22px] items-center relative shrink-0 w-full" data-node-id="12886:12976" data-name="ячейка-таблица-дашборд-диаграмма2">
                            <div className="content-stretch flex items-center relative shrink-0" data-node-id="I12886:12976;3332:186977" data-name="datatable-body-cell">
                              <div className="relative shrink-0" data-node-id="I12886:12976;3332:186978" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#99afd3] relative rounded-[3.048px] shrink-0 size-[16px]" data-node-id="I12886:12976;3332:186979" data-name="tag" />
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center pl-[7px] pr-[6px] py-[5.25px] relative shrink-0" data-node-id="I12886:12976;3332:186928" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12976;3332:186928;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12976;3332:186928;4295:57028;4295:53252">
                                    123 456 789,99₽
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center py-[5.25px] relative shrink-0 w-[47px]" data-node-id="I12886:12976;3332:186929" data-name="datatable-body-cell">
                              <div className="h-[17px] relative shrink-0 w-full" data-node-id="I12886:12976;3332:186929;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full" />
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex h-[22px] items-center relative shrink-0 w-full" data-node-id="12886:12977" data-name="ячейка-таблица-дашборд-диаграмма2">
                            <div className="content-stretch flex items-center relative shrink-0" data-node-id="I12886:12977;3332:186977" data-name="datatable-body-cell">
                              <div className="relative shrink-0" data-node-id="I12886:12977;3332:186978" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#229ac5] relative rounded-[3.048px] shrink-0 size-[16px]" data-node-id="I12886:12977;3332:186979" data-name="tag" />
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center pl-[7px] pr-[6px] py-[5.25px] relative shrink-0" data-node-id="I12886:12977;3332:186928" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12977;3332:186928;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[0] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12977;3332:186928;4295:57028;4295:53252">
                                    <span className="font-normal leading-[normal]">5</span>
                                    <span className="leading-[normal]">87 654 321,50₽</span>
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center py-[5.25px] relative shrink-0 w-[47px]" data-node-id="I12886:12977;3332:186929" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12977;3332:186929;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--green\/500,#22c55e)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12977;3332:186929;4295:57028;4295:53252">
                                    +25.2%
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-center justify-end min-w-px py-[12px] relative" data-node-id="12886:12978" data-name="chart">
                      <div className="content-stretch flex flex-col gap-[12px] items-center relative shrink-0" data-node-id="12886:12979">
                        <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="12886:12980">
                          <div className="content-stretch flex items-end relative shrink-0 w-[153px]" data-node-id="12886:12981">
                            <div className="bg-[#99afd3] flex-[1_0_0] h-[75px] min-w-px relative" data-node-id="12886:12982" />
                            <div className="bg-[#7782ff] flex-[1_0_0] h-[53px] min-w-px relative" data-node-id="12886:12983" />
                          </div>
                          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/bold,600)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:12984">
                            Средства измерения
                          </p>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="12886:12985">
                          <div className="content-stretch flex h-[22px] items-center relative shrink-0 w-full" data-node-id="12886:12986" data-name="ячейка-таблица-дашборд-диаграмма2">
                            <div className="bg-[#99afd3] content-stretch flex items-center relative shrink-0" data-node-id="I12886:12986;3332:186977" data-name="datatable-body-cell">
                              <div className="relative shrink-0" data-node-id="I12886:12986;3332:186978" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#99afd3] relative rounded-[3.048px] shrink-0 size-[16px]" data-node-id="I12886:12986;3332:186979" data-name="tag" />
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center pl-[7px] pr-[6px] py-[5.25px] relative shrink-0" data-node-id="I12886:12986;3332:186928" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12986;3332:186928;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12986;3332:186928;4295:57028;4295:53252" style={{ fontFeatureSettings: '"lnum" 1, "pnum" 1' }}>
                                    125 970 шт.
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center py-[5.25px] relative shrink-0 w-[47px]" data-node-id="I12886:12986;3332:186929" data-name="datatable-body-cell">
                              <div className="h-[17px] relative shrink-0 w-full" data-node-id="I12886:12986;3332:186929;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full" />
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex h-[22px] items-center relative shrink-0 w-full" data-node-id="12886:12987" data-name="ячейка-таблица-дашборд-диаграмма2">
                            <div className="content-stretch flex items-center relative shrink-0" data-node-id="I12886:12987;3332:186977" data-name="datatable-body-cell">
                              <div className="relative shrink-0" data-node-id="I12886:12987;3332:186978" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                                  <div className="bg-[#7782ff] relative rounded-[3.048px] shrink-0 size-[16px]" data-node-id="I12886:12987;3332:186979" data-name="tag" />
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center pl-[7px] pr-[6px] py-[5.25px] relative shrink-0" data-node-id="I12886:12987;3332:186928" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12987;3332:186928;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12987;3332:186928;4295:57028;4295:53252" style={{ fontFeatureSettings: '"lnum" 1, "pnum" 1' }}>
                                    128 136 шт.
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start justify-center py-[5.25px] relative shrink-0 w-[47px]" data-node-id="I12886:12987;3332:186929" data-name="datatable-body-cell">
                              <div className="relative shrink-0 w-full" data-node-id="I12886:12987;3332:186929;4295:57028" data-name="datatable-content">
                                <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--red\/500,#ef4444)] text-ellipsis whitespace-nowrap" data-node-id="I12886:12987;3332:186929;4295:57028;4295:53252">
                                    -10.2%
                                  </p>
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
            </div>
            <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-start min-h-px relative w-full" data-node-id="12886:12988" data-name="2nd lane">
              <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px relative" data-node-id="12886:12989" data-name="Chart">
                <div className="bg-white border border-[var(--content\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[24px] relative rounded-[4px] w-full" data-node-id="12886:12990">
                  <div className="content-stretch flex items-center pb-[6px] relative shrink-0 w-full" data-node-id="12886:12991" data-name="Header">
                    <div className="bg-white content-stretch flex flex-[1_0_0] gap-[12px] h-[24px] items-center min-w-px relative" data-node-id="12886:12992">
                      <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-w-px relative" data-node-id="12886:12993" data-name="CHART TITLE">
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="12886:12994">
                          Лаборатории
                        </p>
                        <div className="relative shrink-0 size-[12px]" data-node-id="12886:12995" data-name="arrow-up-right-and-arrow-down-left-from-center">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRightAndArrowDownLeftFromCenter} />
                        </div>
                      </div>
                      <div className="bg-[rgba(255,255,255,0)] content-stretch flex gap-[4px] items-center overflow-clip py-px relative shrink-0" data-node-id="12886:12996" data-name="Data Content">
                        <div className="bg-[rgba(255,255,255,0)] overflow-clip relative shrink-0 size-[16px]" data-node-id="12886:12997" data-name="Intetity Color Circle">
                          <div className="-translate-x-1/2 -translate-y-1/2 absolute border border-[var(--text\/color,#163146)] border-solid left-1/2 rounded-[3px] size-[12px] top-1/2" data-node-id="12886:12998" />
                        </div>
                        <div className="content-stretch flex items-center relative shrink-0" data-node-id="12886:12999" data-name>
                          <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:13000">
                            Предыдущий период
                          </p>
                        </div>
                      </div>
                      <div className="bg-[rgba(255,255,255,0)] content-stretch flex gap-[4px] items-center overflow-clip py-px relative shrink-0" data-node-id="12886:13001" data-name="Data Content">
                        <div className="bg-[rgba(255,255,255,0)] overflow-clip relative shrink-0 size-[16px]" data-node-id="12886:13002" data-name="Intetity Color Circle">
                          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[var(--text\/color,#163146)] left-1/2 rounded-[3px] size-[12px] top-1/2" data-node-id="12886:13003" />
                        </div>
                        <div className="content-stretch flex items-center relative shrink-0" data-node-id="12886:13004" data-name>
                          <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)] whitespace-nowrap" data-node-id="12886:13005">{`Текущий период `}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative w-full" data-node-id="12886:13006" data-name="New Chartist">
                    <div className="bg-white content-stretch flex flex-[1_0_0] gap-[8px] items-center min-h-px overflow-clip relative w-full" data-node-id="12886:13007" data-name="Chart + Timeline + Value">
                      <div className="[word-break:break-word] content-stretch flex flex-col font-['Inter:Regular'] font-[var(--weight\/regular,400)] h-full items-start justify-between leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/s,11.662px)]" data-node-id="12886:13008">
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:13009">
                          60
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:13010">
                          20
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:13011">
                          -20
                        </p>
                        <p className="h-[15.174px] relative shrink-0 w-full" data-node-id="12886:13012">
                          -60
                        </p>
                      </div>
                      <div className="bg-white content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative" data-node-id="12886:13013" data-name="Chart + Timeline">
                        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="12886:13014">
                          <div className="col-1 h-[298.999px] ml-0 mt-0 relative row-1 w-[611px]" data-node-id="12886:13015">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2411} />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[16.78px] mt-[121.02px] relative row-1" data-node-id="12886:13024">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13025">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--green\/500,#22c55e)] border-b-2 border-r-2 border-solid border-t-2 h-[130.812px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--green\/500,#22c55e)] h-[177.976px] relative shrink-0 w-[33.561px]" data-node-id="12886:13026" />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[119.44px] mt-[151.28px] relative row-1" data-node-id="12886:13027">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13028">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--orange\/500,#f97316)] border-b-2 border-r-2 border-solid border-t-2 h-[130.812px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--orange\/500,#f97316)] h-[147.72px] relative shrink-0 w-[33.561px]" data-node-id="12886:13029" />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[222.09px] mt-[168.19px] relative row-1" data-node-id="12886:13030">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13031">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--red\/500,#ef4444)] border-b-2 border-r-2 border-solid border-t-2 h-[108.565px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--red\/500,#ef4444)] h-[130.812px] relative shrink-0 w-[33.561px]" data-node-id="12886:13032" />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[324.75px] mt-[95.22px] relative row-1" data-node-id="12886:13033">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13034">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--purple\/500,#a855f7)] border-b-2 border-r-2 border-solid border-t-2 h-[165.518px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--purple\/500,#a855f7)] h-[203.782px] relative shrink-0 w-[33.561px]" data-node-id="12886:13035" />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[427.4px] mt-[151px] relative row-1" data-node-id="12886:13036">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13037">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--blue\/500,#3b82f6)] border-b-2 border-r-2 border-solid border-t-2 h-[120.134px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--blue\/500,#3b82f6)] h-[147.72px] relative shrink-0 w-[33.561px]" data-node-id="12886:13038" />
                          </div>
                          <div className="col-1 content-stretch flex items-end ml-[530.06px] mt-[99.67px] relative row-1" data-node-id="12886:13039">
                            <div className="flex items-center justify-center relative shrink-0" data-node-id="12886:13040">
                              <div className="-scale-y-100 flex-none rotate-180">
                                <div className="bg-white border-[var(--sky\/500,#0ea5e9)] border-b-2 border-r-2 border-solid border-t-2 h-[165.518px] relative w-[34.548px]" />
                              </div>
                            </div>
                            <div className="bg-[var(--sky\/500,#0ea5e9)] h-[199.333px] relative shrink-0 w-[33.561px]" data-node-id="12886:13041" />
                          </div>
                        </div>
                        <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="12886:13042" data-name="Timeline">
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13043">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13044">
                              №441
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13045">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13046">
                              №442
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13047">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13048">
                              №443
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13049">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13050">
                              №444
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13051">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13052">
                              №445
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] items-center justify-center min-w-px relative" data-node-id="12886:13053">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] min-w-px not-italic relative text-[color:var(--text\/color,#163146)] text-[length:var(--size\/sx,9.716px)] text-center" data-node-id="12886:13054">
                              №448
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px relative" data-node-id="12886:13055" data-name="Chart">
                <div className="bg-white border border-[var(--content\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[24px] relative rounded-[4px] w-full" data-node-id="12886:13056">
                  <div className="content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13057" data-name="Header">
                    <div className="bg-white content-stretch flex flex-[1_0_0] h-[24px] items-center min-w-px relative" data-node-id="12886:13058">
                      <div className="content-stretch flex flex-[1_0_0] gap-[8px] items-center min-w-px relative" data-node-id="12886:13059" data-name="CHART TITLE">
                        <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic relative shrink-0 text-[color:var(--text\/color,#163146)] text-[length:var(--size\/xm,16.8px)] whitespace-nowrap" data-node-id="12886:13060">
                          Лаборатории
                        </p>
                        <div className="relative shrink-0 size-[12px]" data-node-id="12886:13061" data-name="arrow-up-right-and-arrow-down-left-from-center">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRightAndArrowDownLeftFromCenter} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white content-stretch flex flex-[1_0_0] gap-[32px] items-center min-h-px relative w-full" data-node-id="12886:13062" data-name="New ApexCharts">
                    <div className="relative shrink-0 size-[236px]" data-node-id="12886:13063">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2606} />
                    </div>
                    <div className="border border-[var(--datatable\/base\/border\/color,#e8eff5)] border-solid content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip relative rounded-[6px]" data-node-id="12886:13070" data-name="Шаблон таблицы">
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13071" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13071;3332:186269" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13071;3332:186347" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--green\/500,#22c55e)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13071;3332:186376" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13071;3332:185995" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13071;3332:185995;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13071;3332:185995;4295:57028;4295:53252">
                                №441:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13071;3332:185996" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13071;3332:185996;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13071;3332:185996;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13071;3332:186477" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13071;3332:186477;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13071;3332:186477;4295:57028;4295:53252">
                                13%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13072" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13072;3332:186269" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13072;3332:186347" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--orange\/500,#f97316)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13072;3332:186376" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13072;3332:185995" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13072;3332:185995;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13072;3332:185995;4295:57028;4295:53252">
                                №442:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13072;3332:185996" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13072;3332:185996;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13072;3332:185996;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13072;3332:186477" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13072;3332:186477;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13072;3332:186477;4295:57028;4295:53252">
                                16%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13073" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13073;3332:186269" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13073;3332:186347" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--red\/500,#ef4444)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13073;3332:186376" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13073;3332:185995" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13073;3332:185995;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13073;3332:185995;4295:57028;4295:53252">
                                №443:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13073;3332:185996" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13073;3332:185996;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13073;3332:185996;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13073;3332:186477" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13073;3332:186477;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13073;3332:186477;4295:57028;4295:53252">
                                16%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13074" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13074;3332:186612" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13074;3479:192093" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--violet\/500,#8b5cf6)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13074;3479:192094" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13074;3332:186615" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13074;3332:186615;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13074;3332:186615;4295:57028;4295:53252">
                                №444:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13074;3332:186616" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13074;3332:186616;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13074;3332:186616;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13074;3332:186617" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13074;3332:186617;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13074;3332:186617;4295:57028;4295:53252">
                                17%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13075" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13075;3332:186612" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13075;3479:192093" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--blue\/500,#3b82f6)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13075;3479:192094" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13075;3332:186615" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13075;3332:186615;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13075;3332:186615;4295:57028;4295:53252">
                                №445:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13075;3332:186616" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13075;3332:186616;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13075;3332:186616;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13075;3332:186617" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13075;3332:186617;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13075;3332:186617;4295:57028;4295:53252">
                                17%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[var(--datatable\/row\/background,white)] content-stretch flex items-center relative shrink-0 w-full" data-node-id="12886:13076" data-name="ячейка-таблица-дашборд-диаграмма">
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex h-[25.5px] items-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0" data-node-id="I12886:13076;3332:186269" data-name="datatable-body-cell">
                          <div className="relative shrink-0" data-node-id="I12886:13076;3332:186347" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
                              <div className="bg-[var(--sky\/500,#0ea5e9)] relative rounded-[var(--tag\/border\/radius,4px)] shrink-0 size-[18px]" data-node-id="I12886:13076;3332:186376" data-name="tag" />
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-start justify-center pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative shrink-0" data-node-id="I12886:13076;3332:185995" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13076;3332:185995;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13076;3332:185995;4295:57028;4295:53252">
                                №448:
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-w-px pb-[6.25px] pl-[7px] pr-[12px] pt-[5.25px] relative" data-node-id="I12886:13076;3332:185996" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13076;3332:185996;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-end relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Regular'] font-[var(--weight\/regular,400)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13076;3332:185996;4295:57028;4295:53252">
                                124 810 928,64₽
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="border-[var(--datatable\/body\/cell\/border\/color,#e8eff5)] border-b border-solid content-stretch flex flex-col items-end justify-center pb-[6.25px] pt-[5.25px] px-[7px] relative shrink-0 w-[64px]" data-node-id="I12886:13076;3332:186477" data-name="datatable-body-cell">
                          <div className="relative shrink-0 w-full" data-node-id="I12886:13076;3332:186477;4295:57028" data-name="datatable-content">
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
                              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-[var(--weight\/regular,600)] leading-[normal] not-italic overflow-hidden relative shrink-0 text-[11.662px] text-[color:var(--datatable\/row\/color,#163146)] text-ellipsis whitespace-nowrap" data-node-id="I12886:13076;3332:186477;4295:57028;4295:53252">
                                21%
                              </p>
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
        </div>
      </div>
    </div>
  );
}
