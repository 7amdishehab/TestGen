export default function Logo() {
    return (
        <span aria-hidden="true" className="grid place-items-center">
            <img
                src="/logo%20out.png"
                alt=""
                width={24}
                height={24}
                className="col-start-1 row-start-1"
            />
            <img
                src="/logo%20in.png"
                alt=""
                width={6}
                height={6}
                className="col-start-1 row-start-1"
            />
        </span>
    )
}
